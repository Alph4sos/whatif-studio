import * as THREE from "three";
import { porcelainMat } from "../../engine/heroMaterials";
import { clayMat, createCorkboardTexture, createStylizedMesh } from "../../engine/materials";
import { createHardwoodTexture, createSignTexture } from "./ep2Textures";

export interface SetEOfficeLibraryRig {
  root: THREE.Group;
  faxPaper: THREE.Mesh;
  update: (t: number) => void;
}

/**
 * SET E: RETRO OFFICE & PUBLIC LIBRARY / CLASSROOM
 *
 * Used in Act 2:
 * - Work without Zoom/Slack/AI: towering metal filing cabinets (A-Z), overflowing folders,
 *   humming fax machine spitting paper, corded landline phone, pinned corkboard memos!
 * - School & Library without Google/YouTube: tall bookshelves packed with encyclopedias,
 *   "HOME REPAIR GUIDE" section, heavy gym-workout textbook stack & handwritten notebook!
 */
export function buildSetEOfficeLibrary(): SetEOfficeLibraryRig {
  const root = new THREE.Group();

  // Warm Wood-Parquet & Two-Tone Sage-Cream Institutional Walls
  const floorTex = createHardwoodTexture("#c79b6d", "#ad8154", "#8a623c");
  floorTex.repeat.set(4, 4);
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 0.16, 8.2),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.74 })
  );
  floor.position.set(0, -0.08, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const wallUpper = clayMat("#eae5da", { roughness: 0.88 });
  const wallLower = clayMat("#7f9c8d", { roughness: 0.86 });
  const trimMat = clayMat("#f7f4ee", { roughness: 0.65 });
  const woodMat = clayMat("#a87046", { roughness: 0.68 });
  const darkWoodMat = clayMat("#6e472d", { roughness: 0.72 });
  const steelMat = clayMat("#7c8798", { roughness: 0.45, metalness: 0.42 });
  const chromeMat = clayMat("#e2e8f0", { roughness: 0.25, metalness: 0.82 });

  // Back wall (-Z = -3.9) + Left wall (-X = -5.2) + Right wall (+X = +5.2)
  const addWall = (w: number, d: number, x: number, z: number) => {
    const low = new THREE.Mesh(new THREE.BoxGeometry(w, 1.25, d), wallLower);
    low.position.set(x, 0.625, z);
    low.receiveShadow = true;
    const up = new THREE.Mesh(new THREE.BoxGeometry(w, 3.05, d), wallUpper);
    up.position.set(x, 2.775, z);
    up.receiveShadow = true;
    root.add(low, up);
  };
  addWall(10.6, 0.22, 0, -3.95);
  addWall(0.22, 8.2, -5.2, 0);
  addWall(0.22, 8.2, 5.2, 0);

  // Chair rail molding
  const railBack = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.08, 0.06), trimMat);
  railBack.position.set(0, 1.26, -3.82);
  root.add(railBack);

  // Overhead warm library/office ceiling light glow
  const overhead = new THREE.PointLight("#fff4dd", 1.15, 14, 1.4);
  overhead.position.set(0, 3.85, -0.5);
  root.add(overhead);

  // =========================================================================
  // 1. LEFT ZONE: TOWERING METAL FILING CABINETS (A-Z) + CORK MEMO BOARD
  // =========================================================================
  const cabLabels = ["A - G", "H - N", "O - T", "U - Z"];
  cabLabels.forEach((lbl, idx) => {
    const cab = new THREE.Group();
    cab.position.set(-4.15 + idx * 0.86, 0, -3.32);

    const body = createStylizedMesh(new THREE.BoxGeometry(0.76, 2.38, 0.84), steelMat, { outline: 0.005 });
    body.position.y = 1.19;
    cab.add(body);

    // 4 stacked drawers per cabinet! Pull top drawer open on cabinet #2 with manila folders!
    for (let d = 0; d < 4; d++) {
      const pullOut = idx === 1 && d === 3 ? 0.34 : 0;
      const drawer = createStylizedMesh(
        new THREE.BoxGeometry(0.68, 0.50, 0.10 + pullOut),
        clayMat("#909cad", { roughness: 0.45, metalness: 0.38 }),
        { outline: 0.003 }
      );
      drawer.position.set(0, 0.34 + d * 0.56, 0.41 + pullOut * 0.5);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), chromeMat);
      handle.position.set(0, 0.34 + d * 0.56, 0.48 + pullOut);
      cab.add(drawer, handle);

      // Overflowing colorful manila file folders inside the open drawer!
      if (pullOut > 0) {
        const fCols = ["#f5d796", "#f2b880", "#bae6fd", "#fecaca"];
        for (let f = 0; f < 5; f++) {
          const folder = new THREE.Mesh(
            new THREE.BoxGeometry(0.56, 0.36, 0.025),
            porcelainMat(fCols[f % fCols.length])
          );
          folder.position.set(0, 0.54 + d * 0.56, 0.32 + f * 0.07);
          folder.rotation.x = -0.14;
          cab.add(folder);
        }
      }
    }

    // Crisp brass/white top label sign
    const tag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.24),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(lbl, "FILES", { bg: "#fefce8", fg: "#1e293b", accent: "#b45309", border: "#94a3b8" }),
      })
    );
    tag.position.set(0, 2.16, 0.45);
    cab.add(tag);

    root.add(cab);
  });

  // Big Cork Bulletin Board on Left Wall pinned with paper memos!
  const corkFrame = createStylizedMesh(new THREE.BoxGeometry(0.10, 1.45, 2.35), woodMat, { outline: 0.005 });
  corkFrame.position.set(-5.06, 2.15, -0.8);
  const corkFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 1.26),
    new THREE.MeshStandardMaterial({ map: createCorkboardTexture(), roughness: 0.88 })
  );
  corkFace.rotation.y = Math.PI / 2;
  corkFace.position.set(-5.00, 2.15, -0.8);
  root.add(corkFrame, corkFace);

  // =========================================================================
  // 2. CENTER-LEFT: RETRO OFFICE DESK + HUMMING FAX MACHINE + LANDLINE PHONE
  // =========================================================================
  const officeDesk = new THREE.Group();
  officeDesk.position.set(-2.35, 0, -0.85);
  const odTop = createStylizedMesh(new THREE.BoxGeometry(2.35, 0.10, 1.15), woodMat, { outline: 0.005 });
  odTop.position.y = 0.82;
  const odPedL = createStylizedMesh(new THREE.BoxGeometry(0.58, 0.80, 1.02), darkWoodMat, { outline: 0.004 });
  odPedL.position.set(-0.82, 0.40, 0);
  const odPedR = odPedL.clone();
  odPedR.position.x = 0.82;
  officeDesk.add(odTop, odPedL, odPedR);

  // Classic Beige-Grey Fax Machine with Animated Spitting Paper Sheet!
  const fax = new THREE.Group();
  fax.position.set(-0.48, 0.87, -0.10);
  const fBody = createStylizedMesh(new THREE.BoxGeometry(0.68, 0.24, 0.54), porcelainMat("#dcd7cc"), { outline: 0.004 });
  fBody.position.y = 0.12;
  const fKeypad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.26), clayMat("#64748b"));
  fKeypad.position.set(0.18, 0.24, 0.08);
  const fHandset = createStylizedMesh(new THREE.CapsuleGeometry(0.045, 0.34, 6, 10), porcelainMat("#cbc5b9"), { outline: 0.003 });
  fHandset.rotation.x = Math.PI / 2;
  fHandset.position.set(-0.24, 0.27, 0.02);
  const faxPaper = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.38, 0.014),
    porcelainMat("#ffffff")
  );
  faxPaper.position.set(-0.02, 0.32, -0.18);
  faxPaper.rotation.x = -0.35;
  fax.add(fBody, fKeypad, fHandset, faxPaper);
  officeDesk.add(fax);

  // Towering IN / OUT Paper Stacks on Right Side of Office Desk
  for (let i = 0; i < 6; i++) {
    const sheet = createStylizedMesh(new THREE.BoxGeometry(0.36, 0.055, 0.44), porcelainMat(i % 2 === 0 ? "#fbf9f5" : "#fef3c7"), { outline: 0.002 });
    sheet.position.set(0.65, 0.90 + i * 0.058, 0.08);
    sheet.rotation.y = (i % 3 - 1) * 0.08;
    officeDesk.add(sheet);
  }
  const memoSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.64, 0.34, 0.05),
    new THREE.MeshStandardMaterial({
      map: createSignTexture("FAX ONLY", "NO EMAIL!", { bg: "#fef2f2", fg: "#dc2626", accent: "#1e293b", border: "#dc2626" }),
    })
  );
  memoSign.position.set(0.65, 1.38, -0.25);
  officeDesk.add(memoSign);
  root.add(officeDesk);

  // =========================================================================
  // 3. RIGHT ZONE: PUBLIC LIBRARY BOOKSHELVES + HEAVY TEXTBOOK STUDY TABLE!
  // =========================================================================
  const bookCols = ["#c94c4c", "#3b6eb5", "#4c9668", "#d99b38", "#7a5ca8", "#c9744c", "#38889c"];
  for (let shelfIdx = 0; shelfIdx < 2; shelfIdx++) {
    const shelf = new THREE.Group();
    shelf.position.set(1.45 + shelfIdx * 2.15, 0, -3.42);
    const frame = createStylizedMesh(new THREE.BoxGeometry(1.95, 2.75, 0.62), darkWoodMat, { outline: 0.006 });
    frame.position.y = 1.375;
    shelf.add(frame);

    for (let tier = 0; tier < 4; tier++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.06, 0.56), woodMat);
      plank.position.set(0, 0.36 + tier * 0.62, 0.04);
      shelf.add(plank);
      for (let b = 0; b < 9; b++) {
        const bh = 0.34 + ((b * 7 + tier * 3) % 4) * 0.04;
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, bh, 0.34),
          porcelainMat(bookCols[(shelfIdx * 5 + tier * 3 + b) % bookCols.length])
        );
        bk.position.set(-0.76 + b * 0.19, 0.39 + tier * 0.62 + bh / 2, 0.14);
        shelf.add(bk);
      }
    }

    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.36, 0.08),
      new THREE.MeshStandardMaterial({
        map: createSignTexture(
          shelfIdx === 0 ? "HOME REPAIR" : "ENCYCLOPEDIA",
          shelfIdx === 0 ? "HOW-TO BOOKS" : "VOL. 1 - 24",
          { bg: "#1e3a5f", fg: "#fde68a", accent: "#ffffff" }
        ),
      })
    );
    banner.position.set(0, 2.95, 0.25);
    shelf.add(banner);
    root.add(shelf);
  }

  // Library / School Study Table with Giant Gym-Workout Stack of Textbooks!
  const studyTable = new THREE.Group();
  studyTable.position.set(2.45, 0, -0.55);
  const stTop = createStylizedMesh(new THREE.BoxGeometry(2.4, 0.10, 1.35), woodMat, { outline: 0.005 });
  stTop.position.y = 0.80;
  studyTable.add(stTop);
  for (const lx of [-1.05, 1.05]) {
    for (const lz of [-0.52, 0.52]) {
      const leg = createStylizedMesh(new THREE.CylinderGeometry(0.045, 0.04, 0.80, 10), darkWoodMat, { outline: 0.004 });
      leg.position.set(lx, 0.40, lz);
      studyTable.add(leg);
    }
  }
  // Towering stack of 8 thick textbooks!
  for (let i = 0; i < 8; i++) {
    const tb = createStylizedMesh(
      new THREE.BoxGeometry(0.42, 0.085, 0.54),
      porcelainMat(bookCols[i % bookCols.length]),
      { outline: 0.003 }
    );
    tb.position.set(-0.55, 0.89 + i * 0.088, -0.10);
    tb.rotation.y = (i % 3 - 1) * 0.11;
    studyTable.add(tb);
  }
  // Open handwritten notebook + yellow pencil
  const notebook = createStylizedMesh(new THREE.BoxGeometry(0.56, 0.04, 0.42), porcelainMat("#fbfaf5"), { outline: 0.003 });
  notebook.position.set(0.45, 0.87, 0.18);
  notebook.rotation.y = -0.15;
  const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 8), clayMat("#facc15"));
  pencil.rotation.z = Math.PI / 2;
  pencil.rotation.y = 0.4;
  pencil.position.set(0.55, 0.91, 0.22);
  studyTable.add(notebook, pencil);
  root.add(studyTable);

  const update = (t: number) => {
    // Animated fax paper slowly feeding out of the fax machine!
    const feed = (t * 0.35) % 1.0;
    faxPaper.position.y = 0.24 + feed * 0.18;
  };

  return { root, faxPaper, update };
}
