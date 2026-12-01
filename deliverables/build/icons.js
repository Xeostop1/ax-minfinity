// react-icons(Font Awesome 6)를 색별 PNG로 미리 만들어 icons/ 에 저장함. 덱 스크립트는 경로로 사용.
const fs = require("fs");
const path = require("path");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa6");
const { THEME } = require("./lib");

const NAMES = ["FaUser", "FaRobot", "FaFileLines", "FaLock", "FaCircleQuestion", "FaLinkSlash", "FaListCheck", "FaVial", "FaArrowsRotate",
  "FaClipboardList", "FaMagnifyingGlass", "FaCode", "FaBook", "FaUserTie", "FaFolderOpen", "FaDumbbell", "FaBriefcase", "FaFeather", "FaShieldHalved", "FaFlagCheckered", "FaBug", "FaLightbulb", "FaRocket", "FaUsers", "FaGaugeHigh", "FaComments"];
const COLORS = { blue: "3168C6", navy: "17263C", gray: "728097", purple: "8890FF", white: "FFFFFF", teal: THEME.colors.accent1, amber: THEME.colors.accent2, dark: THEME.colors.dk1, slate: THEME.colors.accent3 };
const dir = path.join(__dirname, "icons");
fs.mkdirSync(dir, { recursive: true });
(async () => {
  for (const n of NAMES) {
    if (!fa[n]) throw new Error("missing icon " + n);
    for (const [cn, hex] of Object.entries(COLORS)) {
      const svg = renderToStaticMarkup(React.createElement(fa[n], { color: "#" + hex, size: 256 }));
      await sharp(Buffer.from(svg)).png().toFile(path.join(dir, `${n}-${cn}.png`));
    }
  }
  console.log("icons ok", NAMES.length);
})();
