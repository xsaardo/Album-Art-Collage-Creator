var MAX_CELLS = 30;

function $(id) { return document.getElementById(id); }

// ---------- Settings ----------

function readInt(id, fallback, min, max) {
	var n = parseInt($(id).value, 10);
	var ok = !isNaN(n) && n >= min && n <= max;
	$(id).classList.toggle("invalid", !ok);
	return ok ? n : fallback;
}

var settings = { size: 100, margin: 0, color: "#ffffff" };

function readStyleSettings() {
	settings.size = readInt("artsize", settings.size, 20, 600);
	settings.margin = readInt("margin", settings.margin, 0, 100);
}

function normalizeHex(v) {
	v = v.trim();
	if (v.charAt(0) !== "#") { v = "#" + v; }
	if (/^#[0-9a-f]{3}$/i.test(v)) {
		v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
	}
	return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null;
}

function applyStyle() {
	var tab = document.querySelector("#albums table");
	if (!tab) { return; }
	tab.style.setProperty("--size", settings.size + "px");
	document.documentElement.style.setProperty("--size", settings.size + "px");
	tab.style.borderSpacing = settings.margin + "px";
	tab.style.backgroundColor = settings.color;
}

// ---------- Grid ----------

function buildGrid() {
	var numRows = readInt("numRows", 3, 1, MAX_CELLS);
	var numCols = readInt("numCols", 10, 1, MAX_CELLS);

	// Keep the covers that still fit after resizing the grid
	var saved = {};
	document.querySelectorAll("#albums img").forEach(function (img) {
		if (img.getAttribute("src")) {
			saved[img.id] = { src: img.getAttribute("src"), title: img.getAttribute("title") };
		}
	});

	var par = $("albums");
	par.innerHTML = "";
	var tab = document.createElement("TABLE");
	par.appendChild(tab);

	for (var i = 0; i < numRows; i++) {
		var row = tab.insertRow(i);
		for (var j = 0; j < numCols; j++) {
			var cell = row.insertCell(j);
			var img = document.createElement("IMG");
			img.id = i + "," + j;
			img.alt = "";
			img.crossOrigin = "anonymous"; // required to export the canvas
			var s = saved[img.id];
			if (s) {
				img.src = s.src;
				if (s.title) { img.title = s.title; }
			}
			img.addEventListener("click", getIMG.bind(null, i, j));
			enableDragAndDrop(img);
			cell.appendChild(img);
		}
	}
	applyStyle();
}

// ---------- Album search (iTunes Search API) ----------

window.getIMG = function (i, j) {
	var searchterm = prompt("Search for an album (artist and/or album name):");
	if (searchterm === null || searchterm.trim() === "") { return; }

	var img = $(i + "," + j);
	var url = "https://itunes.apple.com/search?entity=album&limit=5&term=" +
		encodeURIComponent(searchterm.trim());

	fetch(url)
		.then(function (res) {
			if (!res.ok) { throw new Error("HTTP " + res.status); }
			return res.json();
		})
		.then(function (data) {
			var results = (data.results || []).filter(function (r) { return r.artworkUrl100; });
			if (results.length === 0) {
				alert("No albums found for \"" + searchterm + "\".");
				return;
			}
			img.src = results[0].artworkUrl100.replace("100x100bb", "600x600bb");
			img.title = results[0].artistName + " - " + results[0].collectionName;
		})
		.catch(function (err) {
			console.error(err);
			alert("Error while searching for the album: " + err.message);
		});
};

// ---------- Shuffle ----------

function shuffleCollage() {
	var imgs = Array.prototype.slice.call(document.querySelectorAll("#albums img"));
	var items = imgs.map(function (img) {
		return { src: img.getAttribute("src"), title: img.getAttribute("title") };
	});

	for (var k = items.length - 1; k > 0; k--) { // Fisher-Yates
		var r = Math.floor(Math.random() * (k + 1));
		var tmp = items[k]; items[k] = items[r]; items[r] = tmp;
	}

	imgs.forEach(function (img, idx) {
		var it = items[idx];
		if (it.src) { img.setAttribute("src", it.src); } else { img.removeAttribute("src"); }
		if (it.title) { img.setAttribute("title", it.title); } else { img.removeAttribute("title"); }
	});
}

// ---------- Drag and drop (dropping on another cell swaps them) ----------

var dragSourceId = null;

function enableDragAndDrop(img) {
	img.draggable = true;

	img.addEventListener("dragstart", function (e) {
		if (!img.getAttribute("src")) { e.preventDefault(); return; }
		dragSourceId = img.id;
		e.dataTransfer.effectAllowed = "move";
		e.dataTransfer.setData("text/plain", img.id);
		img.style.opacity = "0.4";
	});

	img.addEventListener("dragend", function () {
		img.style.opacity = "";
		dragSourceId = null;
	});

	img.addEventListener("dragover", function (e) {
		if (dragSourceId === null) { return; }
		e.preventDefault();
		e.dataTransfer.dropEffect = "move";
	});

	img.addEventListener("drop", function (e) {
		e.preventDefault();
		if (dragSourceId === null || dragSourceId === img.id) { return; }
		swapImages($(dragSourceId), img);
	});
}

function swapImages(a, b) {
	["src", "title"].forEach(function (n) {
		var va = a.getAttribute(n), vb = b.getAttribute(n);
		if (vb) { a.setAttribute(n, vb); } else { a.removeAttribute(n); }
		if (va) { b.setAttribute(n, va); } else { b.removeAttribute(n); }
	});
}

// ---------- Download as PNG ----------

function downloadCollage() {
	var tab = document.querySelector("#albums table");
	if (!tab) { return; }

	var size = settings.size, m = settings.margin;
	var rows = tab.rows.length, cols = tab.rows[0].cells.length;
	var canvas = document.createElement("canvas");
	canvas.width = cols * size + (cols + 1) * m;
	canvas.height = rows * size + (rows + 1) * m;
	var ctx = canvas.getContext("2d");
	ctx.fillStyle = settings.color;
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	document.querySelectorAll("#albums img").forEach(function (img) {
		if (!img.getAttribute("src") || !img.complete || img.naturalWidth === 0) { return; }
		var pos = img.id.split(",");
		ctx.drawImage(img,
			m + parseInt(pos[1], 10) * (size + m),
			m + parseInt(pos[0], 10) * (size + m),
			size, size);
	});

	canvas.toBlob(function (blob) {
		if (!blob) { alert("The image could not be generated."); return; }
		var a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = "collage.png";
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
	}, "image/png");
}

// ---------- Init ----------

function onColorText() {
	var hex = normalizeHex($("backcolor").value);
	$("backcolor").classList.toggle("invalid", !hex);
	if (hex) {
		settings.color = hex;
		$("backpicker").value = hex;
		applyStyle();
	}
}

document.addEventListener("DOMContentLoaded", function () {
	$("artsize").addEventListener("input", function () { readStyleSettings(); applyStyle(); });
	$("margin").addEventListener("input", function () { readStyleSettings(); applyStyle(); });
	$("numRows").addEventListener("input", buildGrid);
	$("numCols").addEventListener("input", buildGrid);
	$("backcolor").addEventListener("input", onColorText);
	$("backpicker").addEventListener("input", function () {
		$("backcolor").value = $("backpicker").value;
		onColorText();
	});
	$("shuffleBtn").addEventListener("click", shuffleCollage);
	$("downloadBtn").addEventListener("click", downloadCollage);

	readStyleSettings();
	onColorText();
	buildGrid();
});
