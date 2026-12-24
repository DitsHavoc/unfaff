import { loadReader, render } from "./documents.js";

// Page identities stay independent of their current position on the sheet.
export function arranger(host, add, changed) {
  let pages = [], initial = [], history = [], drag = null, generation = 0;
  const note = add(host, "p", "");
  const undo = add(host, "button", "Undo move", () => {
    pages = history.pop();
    draw();
  });
  const reset = add(host, "button", "Original order", () => {
    remember();
    pages = initial.slice();
    draw();
  });
  const grid = add(host, "div", "");
  grid.className = "sheet";
  function remember() {
    history.push(pages.slice());
    if (history.length > 40) history.shift();
  }
  function move(from, to) {
    if (from === to || from == null || to < 0 || to >= pages.length) return;
    remember();
    pages.splice(to, 0, pages.splice(from, 1)[0]);
    draw();
    grid.children[to].focus({preventScroll:true});
  }
  function draw() {
    changed();
    note.textContent = "Drag pages or use the arrows. The PDF will follow this order.";
    undo.hidden = reset.hidden = false;
    undo.disabled = !history.length;
    reset.disabled = pages.every((page,n) => page === initial[n]);
    grid.replaceChildren();
    pages.forEach(({canvas, file, index, name}, n) => {
      const tile = add(grid, "div", "");
      tile.tabIndex = -1;
      tile.draggable = true;
      tile.title = name;
      tile.append(canvas);
      add(tile, "b", "File " + (file+1) + " · p" + (index+1));
      const label = name + ", page " + (index+1);
      for (const dir of [-1, 1]) {
        const btn = add(tile, "button", dir < 0 ? "←" : "→", () => move(n, n+dir));
        btn.ariaLabel = "Move " + label + (dir < 0 ? " earlier" : " later");
        btn.disabled = !pages[n+dir];
      }
      tile.ondragstart = e => {
        drag = n;
        e.dataTransfer.setData("text/plain", String(n));
        e.dataTransfer.effectAllowed = "move";
      };
      tile.ondragend = () => { drag = null; };
      tile.ondragover = e => {
        if (drag === null) return;
        e.preventDefault();
        e.stopPropagation();
        tile.classList.add("target");
      };
      tile.ondragleave = () => tile.classList.remove("target");
      tile.ondrop = e => {
        if (drag === null) return;
        e.preventDefault();
        e.stopPropagation();
        move(drag,n);
        drag = null;
      };
    });
  }
  function clear() {
    generation++;
    pages = [];
    initial = [];
    history = [];
    drag = null;
    grid.replaceChildren();
    note.textContent = "";
    host.hidden = undo.hidden = reset.hidden = true;
  }
  clear();
  return {
    clear,
    order: () => pages.map(({file,index}) => ({file,index})),
    async open(files) {
      clear();
      host.hidden = false;
      const token = generation;
      const next = [];
      note.textContent = "Loading pages…";
      try {
        for (const [file, source] of files.entries()) {
          const doc = await loadReader(source);
          try {
            if (next.length + doc.numPages > 150)
              throw new RangeError();
            for (let index=0; index<doc.numPages; index++) {
              if (token !== generation) return;
              const page = await doc.getPage(index+1);
              const {canvas} = await render(page, 180);
              page.cleanup();
              next.push({file,index,canvas,name:source.name});
            }
          } finally { await doc.destroy(); }
        }
        if (token !== generation) return;
        initial = next;
        pages = next.slice();
        draw();
      } catch (e) {
        if (token === generation)
          note.textContent = e instanceof RangeError
            ? "Thumbnails support up to 150 pages. You can still merge in file order."
            : "Couldn’t preview this PDF. Check that it opens without a password.";
      }
    }
  };
}
