Promise.all([import("three"), import("three/addons/controls/OrbitControls.js")]).then(([THREE, controlsModule]) => { // 動態載入 three.js 以避開本機模組腳本的來源限制
const OrbitControls = controlsModule.OrbitControls; // 取得滑鼠與觸控相機控制器
const loading = document.getElementById("scene-loading"); // 取得場景載入狀態提示
const SERVER_URL = 'https://cfchen58.synology.me:3443'; // 設定老師全班共用多人伺服器網址
if (loading) loading.remove(); // 在場景程式啟動後移除載入提示
const root = document.getElementById("scene-root"); // 取得 3D 場景掛載節點
const scene = new THREE.Scene(); // 建立浮島公園場景
scene.background = new THREE.Color("#c9edf2"); // 將天空背景設為淡藍色
const camera = new THREE.OrthographicCamera(-16, 16, 16, -16, 0.1, 100); // 建立正交攝影機避免透視變形並容納擴大的島群
camera.position.set(22, 29, 31); // 將攝影機放在右上方斜俯視位置
camera.lookAt(0, 0, 0); // 讓攝影機對準場景中央
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); // 建立平滑抗鋸齒的 WebGL 畫布
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 限制像素比以兼顧畫質與效能
renderer.setSize(window.innerWidth, window.innerHeight); // 將畫布尺寸設為目前視窗大小
renderer.shadowMap.enabled = true; // 開啟柔和陰影計算
renderer.shadowMap.type = THREE.PCFSoftShadowMap; // 使用柔化的陰影取樣方式
renderer.outputColorSpace = THREE.SRGBColorSpace; // 使用標準螢幕色彩空間
renderer.toneMapping = THREE.ACESFilmicToneMapping; // 以電影色調映射柔化亮部
renderer.toneMappingExposure = 1.08; // 微調場景整體曝光亮度
renderer.domElement.className = "three-canvas"; // 指定場景畫布的樣式類別
root.appendChild(renderer.domElement); // 將 3D 畫布加入頁面
const controls = new OrbitControls(camera, renderer.domElement); // 建立滑鼠拖曳與觸控旋轉操作
controls.enableDamping = true; // 開啟平滑慣性相機移動
controls.dampingFactor = 0.065; // 設定相機移動的柔和程度
controls.minZoom = 0.65; // 限制最遠縮放幅度
controls.maxZoom = 2.1; // 限制最近縮放幅度
controls.maxPolarAngle = Math.PI * 0.47; // 避免相機翻轉至水面下方
controls.target.set(0, 0.2, 0); // 將環繞旋轉中心設在浮島群中央
const originalCameraPosition = camera.position.clone(); // 保存預設攝影機位置供重設使用
const originalTarget = controls.target.clone(); // 保存預設旋轉中心供重設使用
const ambient = new THREE.HemisphereLight("#f4ffff", "#7d9b8b", 2.15); // 加入柔和天空與地面環境光
scene.add(ambient); // 將環境光加入場景
const sun = new THREE.DirectionalLight("#fff5d8", 3.2); // 建立溫暖的主方向光
sun.position.set(-9, 17, 11); // 設定日光照射方向
sun.castShadow = true; // 讓主光源投射物件陰影
sun.shadow.mapSize.set(2048, 2048); // 提高陰影貼圖解析度
sun.shadow.camera.left = -18; // 設定陰影攝影機左界
sun.shadow.camera.right = 18; // 設定陰影攝影機右界
sun.shadow.camera.top = 18; // 設定陰影攝影機上界
sun.shadow.camera.bottom = -18; // 設定陰影攝影機下界
sun.shadow.camera.near = 0.5; // 設定陰影攝影機近裁切面
sun.shadow.camera.far = 45; // 設定陰影攝影機遠裁切面
sun.shadow.bias = -0.00025; // 減少陰影表面瑕疵
sun.shadow.radius = 5; // 柔化方向光陰影邊緣
scene.add(sun); // 將主光源加入場景
const material = (color, roughness = 0.82, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra }); // 統一建立霧面實體材質
const waterMaterial = material("#91d8e3", 0.36); // 建立淡藍色水面材質
const water = new THREE.Mesh(new THREE.PlaneGeometry(52, 52), waterMaterial); // 建立大片平坦水面
water.rotation.x = -Math.PI / 2; // 將平面轉為水平水面
water.position.y = -0.16; // 將水面放在平台下方
water.receiveShadow = true; // 讓水面承接浮島與樹木陰影
scene.add(water); // 將水面加入場景
const rippleMaterial = new THREE.MeshBasicMaterial({ color: "#d8f6f2", transparent: true, opacity: 0.34 }); // 建立半透明水紋材質
for (let index = 0; index < 12; index += 1) { // 以規律間距點綴水面波紋
  const ripple = new THREE.Mesh(new THREE.TorusGeometry(0.42 + (index % 3) * 0.12, 0.012, 5, 40), rippleMaterial); // 建立低調圓形水紋
  ripple.rotation.x = Math.PI / 2; // 將圓環平放於水面
  ripple.position.set(-10 + (index % 4) * 6.7, -0.135, -9 + Math.floor(index / 4) * 6.2); // 分散水紋避免遮擋平台
  scene.add(ripple); // 將裝飾水紋加入場景
} // 結束水紋配置
const stripeCanvas = document.createElement("canvas"); // 建立黃黑斜紋貼圖畫布
stripeCanvas.width = 256; // 設定斜紋貼圖寬度
stripeCanvas.height = 256; // 設定斜紋貼圖高度
const stripeContext = stripeCanvas.getContext("2d"); // 取得貼圖繪圖環境
stripeContext.fillStyle = "#f4c738"; // 設定警示斜紋底色為黃色
stripeContext.fillRect(0, 0, 256, 256); // 填滿黃色貼圖背景
stripeContext.fillStyle = "#26343a"; // 設定警示斜紋為深灰黑色
for (let offset = -256; offset < 512; offset += 64) { // 以固定間距繪製斜向色帶
  stripeContext.beginPath(); // 開始繪製一條黑色斜帶
  stripeContext.moveTo(offset, 0); // 設定斜帶左上端點
  stripeContext.lineTo(offset + 25, 0); // 設定斜帶右上端點
  stripeContext.lineTo(offset - 231, 256); // 設定斜帶右下端點
  stripeContext.lineTo(offset - 256, 256); // 設定斜帶左下端點
  stripeContext.closePath(); // 封閉斜帶多邊形
  stripeContext.fill(); // 填色完成斜帶
} // 結束斜紋繪製
const stripeTexture = new THREE.CanvasTexture(stripeCanvas); // 將斜紋畫布轉為 three.js 貼圖
stripeTexture.colorSpace = THREE.SRGBColorSpace; // 以標準螢幕色彩呈現斜紋
stripeTexture.wrapS = THREE.RepeatWrapping; // 允許斜紋沿水平方向重複
stripeTexture.wrapT = THREE.RepeatWrapping; // 允許斜紋沿垂直方向重複
stripeTexture.anisotropy = renderer.capabilities.getMaxAnisotropy(); // 提升斜角表面的貼圖清晰度
const stripeMaterial = new THREE.MeshStandardMaterial({ map: stripeTexture, roughness: 0.88 }); // 建立黃黑斜紋平台側面材質
const deckMaterial = material("#b9c9b9", 0.9); // 建立橋面霧面材質
const railMaterial = material("#f0bd34", 0.48, { metalness: 0.08 }); // 建立亮黃色欄杆材質
const woodMaterial = material("#a86e48", 0.86); // 建立長椅木質材質
const darkMetal = material("#465c5e", 0.58, { metalness: 0.24 }); // 建立燈柱與支架金屬材質
const platformGeometry = new THREE.BoxGeometry(6.6, 0.72, 6.6); // 將五座方形浮島加大以容納不同主題景物
const platformCenters = [[0, 0], [-8.8, 0], [8.8, 0], [0, -8.8], [0, 8.8]]; // 加大五座平台間距並配置公園、雙城、科技城與農村
const islandThemes = [ // 設定五座平台各自的主題與地表顏色
  { name: "中央公園", type: "park", ground: "#d9e8d0" }, // 將中央平台設定為綠意公園
  { name: "摩登城市・西區", type: "city", ground: "#cbd7dc" }, // 將西側平台設定為摩登住宅區
  { name: "摩登城市・東區", type: "city", ground: "#cbd7dc" }, // 將東側平台設定為另一座摩登住宅區
  { name: "未來科技城", type: "tech", ground: "#b9dbe0" }, // 將北側平台設定為科技城市
  { name: "田園農村", type: "rural", ground: "#e1d39c" } // 將南側平台設定為鄉下農村
]; // 結束五個平台主題設定
const platformMaterials = (topMaterial) => [stripeMaterial, stripeMaterial, topMaterial, stripeMaterial, stripeMaterial, stripeMaterial]; // 依各島材質指定表面與警示斜紋側面
const platformMeshes = []; // 儲存平台網格供後續場景配置
const bridgeMeshes = []; // 儲存橋面網格供角色移動與地面點選使用
const walkObstacles = []; // 儲存樹木與建築的角色碰撞範圍
const mesh = (geometry, surface, position, parent = scene) => { // 建立會投射並承接陰影的網格
  const object = new THREE.Mesh(geometry, surface); // 使用指定幾何與材質建立網格
  object.position.set(position[0], position[1], position[2]); // 設定網格在場景中的位置
  object.castShadow = true; // 讓網格投射柔和陰影
  object.receiveShadow = true; // 讓網格承接其他物件陰影
  parent.add(object); // 將網格加入場景或指定群組
  return object; // 回傳網格供呼叫端調整
}; // 結束共用網格建立函式
const addPlatform = (x, z) => { // 建立一座帶有警示側面的浮島
  const theme = islandThemes[platformMeshes.length]; // 依平台建立順序取得專屬島嶼主題
  const topMaterial = material(theme.ground, 0.9); // 為平台建立對應主題的地面材質
  const surfaces = platformMaterials(topMaterial); // 組合主題地面與黃黑條紋側面
  const island = mesh(platformGeometry, surfaces, [x, 0.24, z]); // 建立加大的平台並設定漂浮高度
  island.userData.island = true; // 標記平台以便互動檢視
  island.userData.theme = theme; // 保存平台主題供後續建築與人物配置
  island.userData.surfaces = surfaces; // 保存平台材質供選取後還原外觀
  island.userData.selectedMaterials = [...surfaces]; // 為平台保留可重複使用的選取材質
  island.userData.selectedMaterials[2] = topMaterial.clone(); // 複製平台表面材質避免選取光效影響其他浮島
  island.userData.selectedMaterials[2].emissive = new THREE.Color("#425b34"); // 預先設定平台選取時的綠色亮度
  platformMeshes.push(island); // 記錄平台網格
}; // 結束平台建立函式
platformCenters.forEach(([x, z]) => addPlatform(x, z)); // 建立包含中央平台的五座方形浮島
const addBridge = (x, z, direction) => { // 建立平台間的橋面與黃色護欄
  const length = 2.2; // 設定橋梁銜接加大平台邊緣的長度
  const alongX = direction === "x"; // 判斷橋梁是否沿 X 軸延伸
  const deck = mesh(new THREE.BoxGeometry(alongX ? length : 1.22, 0.2, alongX ? 1.22 : length), deckMaterial, [x, 0.51, z]); // 建立與平台接近齊平的橋面
  deck.castShadow = true; // 讓橋面投射陰影
  bridgeMeshes.push(deck); // 將橋面加入可行走與地面點選清單
  const railLength = length; // 設定欄杆沿橋面的延伸長度
  for (const side of [-1, 1]) { // 在橋面的兩側各建立一道護欄
    const sideOffset = side * 0.53; // 設定護欄離橋面中心的位置
    const railPosition = alongX ? [x, 1.06, z + sideOffset] : [x + sideOffset, 1.06, z]; // 計算欄杆頂部位置
    const railSize = alongX ? [railLength, 0.12, 0.12] : [0.12, 0.12, railLength]; // 設定欄杆頂部橫桿尺寸
    mesh(new THREE.BoxGeometry(...railSize), railMaterial, railPosition); // 建立連續黃色上方扶手
    for (const end of [-1, 0, 1]) { // 沿橋梁兩端與中央配置欄杆立柱
      const postOffset = end * (railLength / 2 - (end === 0 ? 0 : 0.04)); // 計算立柱沿橋向位置
      const postPosition = alongX ? [x + postOffset, 0.82, z + sideOffset] : [x + sideOffset, 0.82, z + postOffset]; // 計算立柱場景座標
      mesh(new THREE.BoxGeometry(0.12, 0.58, 0.12), railMaterial, postPosition); // 建立黃色直立欄杆柱
    } // 結束單側欄杆立柱配置
  } // 結束橋梁兩側欄杆配置
}; // 結束橋梁建立函式
addBridge(-4.4, 0, "x"); // 連接中央公園與西側摩登城市
addBridge(4.4, 0, "x"); // 連接中央公園與東側摩登城市
addBridge(0, -4.4, "z"); // 連接中央公園與北側科技城
addBridge(0, 4.4, "z"); // 連接中央公園與南側農村
const walkableMeshes = [...platformMeshes, ...bridgeMeshes]; // 組合所有允許角色行走與點選的表面
const addTree = (x, z) => { // 以圓柱與低面數圓錐拼出低多邊形樹
  const tree = new THREE.Group(); // 建立樹木零件的共同群組
  tree.position.set(x, 0.62, z); // 將樹木底部放在平台表面
  scene.add(tree); // 將樹木群組加入場景
  mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.83, 7), material("#8c6045"), [0, 0.41, 0], tree); // 以七面圓柱建立樹幹
  const leafColors = ["#4c9a70", "#5eaa79", "#75b984"]; // 準備三層不同明度的樹冠色彩
  const leafLayers = [[0.66, 0.95, 0.88], [1.12, 0.86, 0.72], [1.54, 0.74, 0.58]]; // 設定三層錐形樹冠的位置與尺寸
  leafLayers.forEach(([height, radius, coneHeight], index) => { // 逐層放置樹冠
    mesh(new THREE.ConeGeometry(radius, coneHeight, 6), material(leafColors[index], 0.92), [0, height + coneHeight / 2, 0], tree); // 使用六面圓錐塑造樹葉
  }); // 完成三層樹冠配置
  walkObstacles.push({ type: "circle", x, z, radius: 0.55 }); // 設定樹幹周圍不可穿越的碰撞範圍
}; // 結束低多邊形樹木建立函式
const addBench = (x, z, rotation = 0) => { // 以方塊與圓柱拼出公園長椅
  const bench = new THREE.Group(); // 建立長椅零件共同群組
  bench.position.set(x, 0.62, z); // 將長椅底部放在平台表面
  bench.rotation.y = rotation; // 調整長椅朝向
  scene.add(bench); // 將長椅群組加入場景
  mesh(new THREE.BoxGeometry(1.34, 0.12, 0.42), woodMaterial, [0, 0.49, 0], bench); // 建立長椅座板
  mesh(new THREE.BoxGeometry(1.34, 0.12, 0.1), woodMaterial, [0, 0.91, -0.19], bench); // 建立長椅靠背
  for (const side of [-1, 1]) { // 在長椅兩端放置金屬椅腳
    mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.48, 6), darkMetal, [side * 0.49, 0.25, 0], bench); // 以低面數圓柱建立椅腳
    mesh(new THREE.BoxGeometry(0.11, 0.1, 0.52), darkMetal, [side * 0.49, 0.43, 0], bench); // 建立椅腳橫向支撐
  } // 結束長椅兩端支架配置
}; // 結束長椅建立函式
const addLamp = (x, z) => { // 以圓柱與球體拼出低多邊形路燈
  const lamp = new THREE.Group(); // 建立路燈零件共同群組
  lamp.position.set(x, 0.62, z); // 將路燈底部放在平台表面
  scene.add(lamp); // 將路燈群組加入場景
  mesh(new THREE.CylinderGeometry(0.065, 0.11, 1.78, 7), darkMetal, [0, 0.89, 0], lamp); // 以七面圓柱建立燈柱
  mesh(new THREE.CylinderGeometry(0.25, 0.16, 0.14, 7), darkMetal, [0, 1.82, 0], lamp); // 建立燈罩頂蓋
  mesh(new THREE.SphereGeometry(0.18, 8, 6), material("#ffe69a", 0.34, { emissive: "#ffd763", emissiveIntensity: 0.46 }), [0, 1.67, 0], lamp); // 建立暖黃色低多邊形燈球
}; // 結束路燈建立函式
const pathMaterial = material("#efe7d2", 0.95); // 建立淡沙色步道材質
const cityRoadMaterial = material("#899ba1", 0.92); // 建立現代街區道路材質
const techGlowMaterial = new THREE.MeshStandardMaterial({ color: "#64d7e5", emissive: "#188caa", emissiveIntensity: 0.8, roughness: 0.35 }); // 建立科技城發光裝飾材質
const farmGreen = material("#83aa53", 0.92); // 建立農田作物的綠色材質
const farmGold = material("#d4ad46", 0.92); // 建立成熟稻田的金色材質
const islandGroups = islandThemes.map((theme, index) => ({ theme, center: platformCenters[index] })); // 將各主題與平台座標配對
const addIslandLoopPath = (center, surface) => { // 在各島內側設置環島步道或街區道路
  const [x, z] = center; // 讀取島嶼世界座標
  const y = 0.614; // 將道路放在平台表面上方
  const width = 0.48; // 設定環島道路寬度
  const length = 5.65; // 保留平台邊緣與道路之間的空間
  mesh(new THREE.BoxGeometry(length, 0.025, width), surface, [x, y, z - 2.38]); // 建立島嶼北側橫向道路
  mesh(new THREE.BoxGeometry(length, 0.025, width), surface, [x, y, z + 2.38]); // 建立島嶼南側橫向道路
  mesh(new THREE.BoxGeometry(width, 0.025, length), surface, [x - 2.38, y, z]); // 建立島嶼西側縱向道路
  mesh(new THREE.BoxGeometry(width, 0.025, length), surface, [x + 2.38, y, z]); // 建立島嶼東側縱向道路
}; // 結束島嶼步道與道路建立函式
const addModernBuilding = (x, z, floors, facadeColor, accentColor, style) => { // 在摩登城市建造帶窗住宅樓
  const floorHeight = 0.53; // 設定每層樓的高度
  const width = 1.12; // 設定住宅樓正面寬度
  const depth = 1.03; // 設定住宅樓側面深度
  const height = floors * floorHeight; // 依樓層數計算建築總高度
  const baseY = 0.63; // 將建築底部放在平台表面上
  walkObstacles.push({ type: "box", x, z, halfWidth: width / 2 + 0.13, halfDepth: depth / 2 + 0.13 }); // 設定住宅牆面與屋簷的碰撞範圍
  const building = new THREE.Group(); // 建立一棟住宅的組件群組
  building.position.set(x, baseY, z); // 設定住宅樓的世界座標
  scene.add(building); // 將住宅樓群組加入場景
  mesh(new THREE.BoxGeometry(width, height, depth), material(facadeColor, 0.88), [0, height / 2, 0], building); // 建立住宅樓主體
  mesh(new THREE.BoxGeometry(width + 0.12, 0.13, depth + 0.12), material(accentColor, 0.8), [0, height + 0.055, 0], building); // 建立簡潔的屋頂簷口
  const windowMaterial = material(style === "warm" ? "#ffe5a0" : "#b8e3ee", 0.38, { emissive: style === "warm" ? "#6c5221" : "#315c69", emissiveIntensity: 0.2 }); // 建立溫暖或清冷的住宅窗戶
  for (let floor = 0; floor < floors; floor += 1) { // 逐層為住宅加上明亮窗戶
    for (const windowX of [-0.29, 0.29]) { // 在正面配置左右兩扇窗
      mesh(new THREE.BoxGeometry(0.2, 0.24, 0.035), windowMaterial, [windowX, 0.3 + floor * floorHeight, depth / 2 + 0.018], building); // 加上面向街道的正面窗戶
      mesh(new THREE.BoxGeometry(0.035, 0.24, 0.2), windowMaterial, [width / 2 + 0.018, 0.3 + floor * floorHeight, windowX], building); // 加上住宅側面窗戶
    } // 結束單層窗戶配置
  } // 結束住宅各樓層窗戶配置
  mesh(new THREE.BoxGeometry(0.23, 0.31, 0.06), material(accentColor), [0, 0.17, depth / 2 + 0.03], building); // 加上住宅入口大門
  if (style === "warm") mesh(new THREE.BoxGeometry(0.68, 0.1, 0.44), material("#5c777f"), [0, height + 0.16, 0], building); // 為暖色住宅增設陽台屋頂平台
  if (floors >= 5) mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.56, 6), darkMetal, [0.29, height + 0.38, -0.25], building); // 為較高住宅加上小型天線
}; // 結束摩登住宅樓建立函式
const addTechTower = (x, z, height, width, color, ring = false) => { // 建立發光玻璃外觀的科技城摩天樓
  const tower = new THREE.Group(); // 建立科技大樓組件群組
  tower.position.set(x, 0.63, z); // 將科技大樓放在島嶼表面
  scene.add(tower); // 將科技大樓群組加入場景
  const baseWidth = width * 1.18; // 加寬底座增加大樓穩定感
  walkObstacles.push({ type: "box", x, z, halfWidth: baseWidth / 2 + 0.12, halfDepth: baseWidth / 2 + 0.12 }); // 設定科技大樓底座的碰撞範圍
  mesh(new THREE.BoxGeometry(baseWidth, 0.22, baseWidth), darkMetal, [0, 0.11, 0], tower); // 建立深色科技建築底座
  mesh(new THREE.BoxGeometry(width, height, width), material(color, 0.42, { metalness: 0.22 }), [0, height / 2 + 0.2, 0], tower); // 建立科技大樓玻璃主體
  const floors = Math.floor(height / 0.38); // 依大樓高度計算發光樓層數
  for (let floor = 0; floor < floors; floor += 1) { // 沿大樓立面排列科技光窗
    for (const side of [-1, 1]) { // 在正面兩側排列垂直窗帶
      mesh(new THREE.BoxGeometry(0.1, 0.19, 0.035), techGlowMaterial, [side * width * 0.23, 0.32 + floor * 0.38, width / 2 + 0.018], tower); // 加上科技大樓發光正面窗
      mesh(new THREE.BoxGeometry(0.035, 0.19, 0.1), techGlowMaterial, [width / 2 + 0.018, 0.32 + floor * 0.38, side * width * 0.23], tower); // 加上科技大樓發光側面窗
    } // 結束單層科技窗配置
  } // 結束科技大樓發光窗配置
  mesh(new THREE.BoxGeometry(width * 0.38, 0.15, width * 0.38), techGlowMaterial, [0, height + 0.28, 0], tower); // 設置發光天台裝飾
  mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.66, 6), darkMetal, [0, height + 0.67, 0], tower); // 加上低面數通訊天線
  if (ring) { // 只為主塔添加環繞科技光環
    const halo = new THREE.Mesh(new THREE.TorusGeometry(width * 0.86, 0.035, 6, 32), techGlowMaterial); // 建立環形發光裝置
    halo.rotation.x = Math.PI / 2; // 將光環平放圍繞科技大樓
    halo.position.y = height * 0.72; // 將光環升至大樓上半部
    halo.castShadow = true; // 讓光環投射細緻陰影
    tower.add(halo); // 將發光環加入科技大樓
  } // 結束主塔光環配置
}; // 結束科技大樓建立函式
const addFarmHouse = (x, z) => { // 建立農村中的木造農舍
  walkObstacles.push({ type: "box", x, z, halfWidth: 0.82, halfDepth: 0.72 }); // 設定農舍牆面與屋頂的碰撞範圍
  const house = new THREE.Group(); // 建立農舍各部件的群組
  house.position.set(x, 0.63, z); // 將農舍放在田園平台表面
  scene.add(house); // 將農舍加入場景
  mesh(new THREE.BoxGeometry(1.34, 1.02, 1.12), material("#ead7b1"), [0, 0.51, 0], house); // 建立淺色農舍主體
  mesh(new THREE.ConeGeometry(1.03, 0.76, 4), material("#b9664c"), [0, 1.4, 0], house).rotation.y = Math.PI / 4; // 建立紅瓦四坡屋頂
  mesh(new THREE.BoxGeometry(0.29, 0.57, 0.05), material("#8f6245"), [0, 0.29, 0.59], house); // 建立農舍木門
  for (const side of [-1, 1]) mesh(new THREE.BoxGeometry(0.22, 0.24, 0.04), material("#9bd5dd", 0.42), [side * 0.39, 0.62, 0.59], house); // 為農舍正面加上藍色窗戶
}; // 結束木造農舍建立函式
const walkers = []; // 儲存所有待執行步行動畫的角色
const addWalkway = (center, localPoints) => localPoints.map(([x, z]) => [center[0] + x, center[1] + z]); // 將島內步行路線轉換成世界座標
function makeChibi(options = {}) { // 建立可設定服飾外觀與路線的 Q 版行人
  const { position = [0, 0], shirtColor = "#e98563", hairColor = "#49362f", hat = false, backpack = false, skinColor = "#f3c6a5", pantsColor = "#3e6376", scale = 1, route = [], speed = 0.48, phase = Math.random() * 12 } = options; // 讀取外觀、尺寸與行走路線參數
  const person = new THREE.Group(); // 建立承載角色零件的根節點
  person.position.set(position[0], 0.615, position[1]); // 將人物腳底放在平台表面
  person.scale.setScalar(scale); // 設定人物整體尺寸比例
  scene.add(person); // 將人物加入 3D 場景
  const shirt = material(shirtColor, 0.9); // 建立人物上衣材質
  const hair = material(hairColor, 0.9); // 建立人物頭髮材質
  const skin = material(skinColor, 0.86); // 建立人物膚色材質
  const pants = material(pantsColor, 0.9); // 建立人物褲子材質
  const bodyHeight = 0.78; // 將身體比例設定為頭部直徑的約 1.5 倍
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, bodyHeight - 0.38, 4, 8), shirt); // 使用膠囊體建立約 1.5 個頭高的上身
  torso.position.y = 0.99; // 將上身放在腿部關節與頭部之間
  torso.castShadow = true; // 讓上身投射柔和陰影
  person.add(torso); // 將上身加入人物
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), skin); // 使用低面數球體建立人物頭部
  head.position.set(0, 1.54, 0.015); // 將頭部放在上身正上方
  head.castShadow = true; // 讓頭部投射柔和陰影
  person.add(head); // 將頭部加入人物
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.278, 9, 6), hair); // 建立球形低多邊形髮型
  hairCap.scale.set(1, 0.47, 1); // 將髮型壓成頭頂的髮帽形狀
  hairCap.position.set(0, 1.7, -0.015); // 將頭髮放在頭頂略偏後方
  hairCap.castShadow = true; // 讓髮型投射陰影
  person.add(hairCap); // 將頭髮加入人物
  const eyeMaterial = material("#33454a", 0.7); // 建立深色眼睛材質
  for (const side of [-1, 1]) { // 在臉部左右兩側配置小眼睛
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5), eyeMaterial); // 建立低多邊數小球眼睛
    eye.position.set(side * 0.085, 1.55, 0.259); // 將眼睛放在頭部正面
    person.add(eye); // 將眼睛加入人物
  } // 結束人物雙眼配置
  let hatGroup = null; // 保存可切換顯示的帽子群組
  if (hat) { // 依照參數為人物加上帽子
    hatGroup = new THREE.Group(); // 建立帽子零件的共同群組
    const hatMaterial = material(options.hatColor || "#e5b64a", 0.84); // 建立可指定顏色的帽子材質
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.055, 8), hatMaterial); // 以低面數圓柱建立帽簷
    brim.position.y = 1.79; // 將帽簷放在頭頂上方
    hatGroup.add(brim); // 將帽簷加入帽子群組
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.19, 8), hatMaterial); // 建立圓柱形帽冠
    crown.position.y = 1.9; // 將帽冠放在帽簷中央
    crown.castShadow = true; // 讓帽冠投射柔和陰影
    hatGroup.add(crown); // 將帽冠加入帽子群組
    person.add(hatGroup); // 將帽子群組加入人物
  } // 結束帽子建立
  let backpackMesh = null; // 保存可切換顯示的背包網格
  if (backpack) { // 依照參數為人物加上背包
    backpackMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.16), material(options.backpackColor || "#c77848", 0.92)); // 建立低調方形背包
    backpackMesh.position.set(0, 1.01, -0.235); // 將背包放在人物背後
    backpackMesh.castShadow = true; // 讓背包投射柔和陰影
    person.add(backpackMesh); // 將背包加入人物
  } // 結束背包建立
  const shoulderJoints = []; // 保存左右肩膀關節供手臂擺動
  for (const side of [-1, 1]) { // 為人物建立左右兩側活動手臂
    const shoulder = new THREE.Group(); // 建立一側手臂的肩關節群組
    shoulder.position.set(side * 0.235, 1.22, 0); // 將關節放在上身肩膀處
    shoulder.rotation.z = side * -0.1; // 讓手臂自然垂在身體兩側
    person.add(shoulder); // 將肩關節掛在人物上身根節點
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.32, 4, 6), shirt); // 使用膠囊體建立活動手臂
    arm.position.y = -0.24; // 將手臂掛在肩膀關節下方
    arm.castShadow = true; // 讓手臂投射柔和陰影
    shoulder.add(arm); // 將手臂連接到肩關節
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 5), skin); // 使用小球建立手掌
    hand.position.y = -0.49; // 將手掌接在手臂末端
    shoulder.add(hand); // 將手掌連接到肩關節
    shoulderJoints.push(shoulder); // 保存肩關節以供步行動畫控制
  } // 結束左右手臂關節配置
  const hipJoints = []; // 保存左右髖部關節供腿部擺動
  for (const side of [-1, 1]) { // 為人物建立左右兩條活動腿
    const hip = new THREE.Group(); // 建立一側腿部的髖關節群組
    hip.position.set(side * 0.105, 0.59, 0); // 將關節放在身體下方髖部
    person.add(hip); // 將髖關節掛在人物根節點
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.093, 0.29, 4, 6), pants); // 使用膠囊體建立活動腿部
    leg.position.y = -0.285; // 將腿部掛在髖關節下方
    leg.castShadow = true; // 讓腿部投射柔和陰影
    hip.add(leg); // 將腿部連接到髖關節
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.115, 7, 5), material("#f1e7d2", 0.9)); // 使用小球建立圓潤鞋子
    shoe.scale.set(0.9, 0.58, 1.34); // 將鞋子調整成向前延伸的形狀
    shoe.position.set(0, -0.51, 0.045); // 將鞋子接在腿部底端
    hip.add(shoe); // 將鞋子連接到髖關節
    hipJoints.push(hip); // 保存髖關節以供步行動畫控制
  } // 結束左右腿部關節配置
  person.userData.appearance = { shirt, hair, hat: hatGroup, backpack: backpackMesh }; // 保存可即時調整的角色外觀
  person.userData.walk = { root: person, shoulders: shoulderJoints, hips: hipJoints, route, speed, phase }; // 保存人物動畫關節與行走路線
  walkers.push(person.userData.walk); // 將人物加入全場景行走動畫清單
  return person; // 回傳已建立的人物物件供後續調整
} // 結束 Q 版人物建立函式
function animateWalk(characters, time) { // 依時間以正弦波驅動手腳與人物路線
  characters.forEach((character) => { // 逐一更新每個人物的行走動作
    const walk = character.userData ? character.userData.walk : character; // 相容讀取人物或行走資料物件
    const phase = walk.isPlayer ? walk.stepPhase : time * walk.speed + walk.phase; // 依玩家步態或島民相位計算動畫時間
    const moving = walk.isPlayer ? walk.isMoving : true; // 判斷玩家是否移動或島民持續漫步
    const swing = moving ? Math.sin(phase) * 0.48 : 0; // 以正弦波計算手腳前後擺動幅度
    walk.shoulders.forEach((joint, index) => { joint.rotation.x = (index === 0 ? 1 : -1) * swing; }); // 讓兩側手臂交錯自然擺動
    walk.hips.forEach((joint, index) => { joint.rotation.x = (index === 0 ? -1 : 1) * swing; }); // 讓兩條腿與手臂反向交錯擺動
    walk.root.position.y = 0.615 + (moving ? Math.abs(Math.sin(phase * 2)) * 0.035 : 0); // 只在行走時讓角色隨步伐輕微起伏
    if (walk.route.length < 2) return; // 路線點不足時仍保留原地行走動畫
    const routeLength = walk.route.length; // 取得閉合路線的邊數
    const progress = (time * walk.speed * 0.46 + walk.phase) % routeLength; // 計算沿環形步道前進的路段與距離
    const segment = Math.floor(progress); // 取得當前路線的起點索引
    const fraction = progress - segment; // 取得當前路段的移動比例
    const start = walk.route[segment]; // 讀取當前路段起點
    const end = walk.route[(segment + 1) % routeLength]; // 讀取下一個路線點並在終點回繞
    const dx = end[0] - start[0]; // 計算當前路段的水平位移
    const dz = end[1] - start[1]; // 計算當前路段的深度位移
    walk.root.position.x = THREE.MathUtils.lerp(start[0], end[0], fraction); // 依路段比例插值人物水平位置
    walk.root.position.z = THREE.MathUtils.lerp(start[1], end[1], fraction); // 依路段比例插值人物深度位置
    walk.root.rotation.y = Math.atan2(dx, dz); // 讓人物面向實際行走方向
  }); // 完成所有人物的逐影格更新
} // 結束行走動畫函式
const routeCorners = [[-2.33, -2.33], [2.33, -2.33], [2.33, 2.33], [-2.33, 2.33]]; // 設定避開島嶼建物的方形步行路線
const cityFacadeSets = [ // 準備兩座摩登城市各自的建築配色
  ["#f1d6be", "#c5e0dc", "#e7c2ac", "#c6d5eb", "#ead9b9", "#d0e6dc"], // 西側城市使用柔和暖色住宅
  ["#c2d6e8", "#f0d7bc", "#c2dfd8", "#e6c6d1", "#d2d3ea", "#dce4c5"] // 東側城市使用清新多彩住宅
]; // 結束城市住宅配色設定
islandGroups.forEach(({ theme, center }, islandIndex) => { // 逐一裝飾公園、城市、科技城與農村
  const [cx, cz] = center; // 讀取目前平台的世界座標
  addIslandLoopPath(center, theme.type === "city" ? cityRoadMaterial : pathMaterial); // 為主題島嶼加入環狀步道
  if (theme.type === "park") { // 裝飾中央公園島嶼
    addTree(cx - 1.24, cz - 1.22); // 在公園西北角種植樹木
    addTree(cx + 1.22, cz - 1.22); // 在公園東北角種植樹木
    addTree(cx - 1.27, cz + 1.18); // 在公園西南角種植樹木
    addTree(cx + 1.27, cz + 1.18); // 在公園東南角種植樹木
    addBench(cx - 0.52, cz - 0.12, Math.PI / 2); // 在公園中央偏西放置長椅
    addBench(cx + 0.52, cz + 0.12, -Math.PI / 2); // 在公園中央偏東放置長椅
    addLamp(cx - 1.8, cz); // 在公園西側步道放置路燈
    addLamp(cx + 1.8, cz); // 在公園東側步道放置路燈
    const fountain = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 0.16, 8), material("#91c8c3", 0.45)); // 建立低多邊形公園噴泉池
    fountain.position.set(cx, 0.72, cz); // 將噴泉池放在公園中央
    fountain.castShadow = true; // 讓噴泉池投射柔和陰影
    scene.add(fountain); // 將噴泉池加入公園
    walkObstacles.push({ type: "circle", x: cx, z: cz, radius: 0.72 }); // 避免角色穿越噴泉水池
    const waterJet = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), material("#9ce4e8", 0.28)); // 建立噴泉中央水球
    waterJet.position.set(cx, 0.97, cz); // 將噴泉水球放在池面上方
    waterJet.castShadow = true; // 讓噴泉水球投射柔和陰影
    scene.add(waterJet); // 將水球加入公園噴泉
  } // 結束中央公園景物配置
  if (theme.type === "city") { // 為兩座摩登城市配置住宅街區
    const colors = cityFacadeSets[islandIndex - 1]; // 依城市索引讀取六種住宅配色
    const homePositions = [[-1.8, -0.86], [0, -0.86], [1.8, -0.86], [-1.8, 0.86], [0, 0.86], [1.8, 0.86]]; // 以兩排住宅打造緊湊城市街廓
    homePositions.forEach(([x, z], homeIndex) => { // 逐棟建立帶有窗戶的摩登住宅
      const floors = 3 + ((homeIndex + islandIndex) % 4); // 交錯設定三到六層住宅高度
      const color = colors[homeIndex]; // 依住宅位置選取專屬外牆色彩
      const accent = homeIndex % 2 === 0 ? "#668b91" : "#a87557"; // 交錯配置住宅簷口顏色
      addModernBuilding(cx + x, cz + z, floors, color, accent, islandIndex === 1 ? "warm" : "cool"); // 在指定街區加入現代住宅
    }); // 結束單座摩登城市住宅街廓
    addLamp(cx - 1.95, cz + 1.78); // 在城市街角增設路燈
    addLamp(cx + 1.95, cz - 1.78); // 在另一個城市街角增設路燈
  } // 結束摩登城市街區配置
  if (theme.type === "tech") { // 建立北側未來科技城天際線
    addTechTower(cx - 1.28, cz - 0.92, 2.8, 0.78, "#639cae"); // 建立科技城西側玻璃塔
    addTechTower(cx + 1.22, cz - 0.95, 3.8, 0.94, "#568ba7", true); // 建立帶有發光環的科技城中央主塔
    addTechTower(cx - 1.16, cz + 0.94, 2.2, 0.72, "#77b7b2"); // 建立科技城南側低塔
    addTechTower(cx + 1.34, cz + 0.95, 2.7, 0.76, "#7b9ac0"); // 建立科技城東南側玻璃塔
    mesh(new THREE.BoxGeometry(0.95, 0.06, 0.18), techGlowMaterial, [cx, 0.66, cz + 2.04]); // 在科技城步道邊加入青色發光導引線
    mesh(new THREE.BoxGeometry(0.18, 0.06, 0.95), techGlowMaterial, [cx - 2.04, 0.66, cz]); // 在科技城西側增設發光導引線
  } // 結束科技城天際線配置
  if (theme.type === "rural") { // 裝飾南側鄉下農村與農田
    addFarmHouse(cx - 1.42, cz - 1.08); // 在農村西側建造紅瓦農舍
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 1.5, 8), material("#d6d2b7")); // 建立低面數農村穀倉
    silo.position.set(cx + 1.6, 1.38, cz - 1.22); // 將穀倉放在農舍旁
    silo.castShadow = true; // 讓穀倉投射柔和陰影
    scene.add(silo); // 將穀倉加入農村
    walkObstacles.push({ type: "circle", x: cx + 1.6, z: cz - 1.22, radius: 0.48 }); // 設定穀倉周圍的角色碰撞範圍
    const siloRoof = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.38, 8), material("#9d6d53")); // 建立穀倉頂部錐形屋頂
    siloRoof.position.set(cx + 1.6, 2.32, cz - 1.22); // 將屋頂放在穀倉頂端
    scene.add(siloRoof); // 將穀倉屋頂加入農村
    for (const row of [-0.66, -0.1, 0.46, 1.02]) { // 沿農田方向配置平行作物行
      mesh(new THREE.BoxGeometry(1.64, 0.035, 0.13), material("#9a7f4a"), [cx + 0.92, 0.66, cz + row]); // 建立田埂與作物畦
      for (let crop = 0; crop < 6; crop += 1) { // 沿每一道田埂種植作物
        const cropX = cx + 0.2 + crop * 0.28; // 計算作物在田畦中的水平位置
        const color = (crop + Math.round(row * 2)) % 3 === 0 ? farmGold : farmGreen; // 混合綠色幼苗與金色成熟作物
        mesh(new THREE.ConeGeometry(0.09, 0.38, 5), color, [cropX, 0.84, cz + row]); // 以低面數小圓錐塑造一株農作物
      } // 結束單條農田作物列
    } // 結束農村平行農田配置
    const windmillPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.44, 6), material("#eee6d4")); // 建立風車細長支柱
    windmillPole.position.set(cx - 1.72, 1.38, cz + 1.12); // 將風車立在農田角落
    windmillPole.castShadow = true; // 讓風車支柱投射柔和陰影
    scene.add(windmillPole); // 將風車支柱加入農村
    const windmillHub = new THREE.SphereGeometry(0.12, 7, 5); // 建立低面數風車中心球
    mesh(windmillHub, material("#f2eee2"), [cx - 1.72, 2.08, cz + 1.12]); // 將風車中心球放在支柱頂端
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { // 以四片葉片組成鄉村風車
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.58, 0.07), material("#faf1db")); // 建立細長風車葉片
      blade.position.set(cx - 1.72 + Math.sin(angle) * 0.31, 2.08 + Math.cos(angle) * 0.31, cz + 1.12); // 將葉片放射排列在風車中心周圍
      blade.rotation.z = -angle; // 依環繞角度轉動風車葉片
      blade.castShadow = true; // 讓風車葉片投射柔和陰影
      scene.add(blade); // 將葉片加入農村風車
    } // 結束風車四片葉片配置
    addTree(cx + 1.83, cz + 1.58); // 在農村步道旁種植一棵鄉村樹
  } // 結束鄉村景物配置
  const route = addWalkway(center, routeCorners); // 取得當前島嶼的環形步行路線
  const outfits = [ // 為各島居民設定不同上衣與頭髮顏色
    ["#7bb47d", "#51382b", "#e2a35a"], // 配置公園遊客的綠色與暖橙服飾
    ["#df826d", "#47342f", "#7297bd"], // 配置西側城市居民服飾
    ["#5798aa", "#38343f", "#d49a54"], // 配置東側城市居民服飾
    ["#58ced0", "#303f70", "#b687d0"], // 配置科技城居民的明亮服飾
    ["#d9ab4e", "#62442f", "#779657"] // 配置農村居民的田園服飾
  ]; // 結束五座島嶼居民配色
  const residentCount = theme.type === "park" ? 4 : 3; // 在公園安排四位遊客並於其他島安排三位居民
  for (let resident = 0; resident < residentCount; resident += 1) { // 逐一建立沿路行走的居民
    const outfit = outfits[islandIndex]; // 讀取目前島嶼的居民服裝色彩
    const corner = route[resident % route.length]; // 將居民初始位置分散到不同路線角落
    makeChibi({ position: corner, shirtColor: outfit[resident % outfit.length], hairColor: outfit[(resident + 1) % outfit.length], hat: theme.type === "rural" || (theme.type === "park" && resident === 0), backpack: resident === 1 || (theme.type === "tech" && resident === 0), hatColor: theme.type === "tech" ? "#45bcc8" : "#e5b64a", route, speed: 0.34 + resident * 0.06, phase: islandIndex * 1.8 + resident * 2.3 }); // 建立配有行走路線、上衣髮色與帽子背包的人物
  } // 結束目前島嶼居民配置
}); // 完成五座主題平台的景觀與人物配置
const stampLocations = [ // 設定分布於五座主題島的集章地點
  { name: "中央公園", description: "在中央噴泉旁歇歇腳，欣賞環繞步道與綠樹。", question: "8 + 7 = ？", options: ["14", "15", "16", "17"], answer: 1, position: [0, 0.64, 2.38] }, // 將第一題放在公園南側步道
  { name: "西區街角", description: "漫步暖色住宅街，看看窗台與街角燈光。", question: "18 - 9 = ？", options: ["7", "8", "9", "10"], answer: 2, position: [-8.8, 0.64, 2.38] }, // 將第二題放在西側城市
  { name: "東區街角", description: "走進繽紛摩登街區，發現城市裡的日常風景。", question: "6 × 4 = ？", options: ["20", "22", "24", "28"], answer: 2, position: [8.8, 0.64, 2.38] }, // 將第三題放在東側城市
  { name: "未來科技城", description: "抬頭欣賞玻璃高塔與環繞主塔的科技光環。", question: "32 ÷ 4 = ？", options: ["6", "7", "8", "9"], answer: 2, position: [0, 0.64, -11.18] }, // 將第四題放在北側科技城
  { name: "田園農村", description: "沿著稻田走到農舍，感受寧靜的鄉村風光。", question: "15 + 17 = ？", options: ["30", "31", "32", "33"], answer: 2, position: [0, 0.64, 11.18] } // 將第五題放在南側農村
]; // 結束五個集章地點設定
const stamps = stampLocations.map((location, index) => { // 為每個集章地點建立地面橘色圓環
  const fill = new THREE.Mesh(new THREE.CircleGeometry(0.56, 32), new THREE.MeshBasicMaterial({ color: "#f28a32", transparent: true, opacity: 0, depthWrite: false })); // 建立答對後顯示的橘色實心圓
  fill.rotation.x = -Math.PI / 2; // 將圓形底色平放在地面
  fill.position.set(location.position[0], location.position[1] - 0.012, location.position[2]); // 將底色貼近平臺或橋面
  scene.add(fill); // 將圓形底色加入場景
  const ringMaterial = new THREE.MeshBasicMaterial({ color: "#f28a32", side: THREE.DoubleSide }); // 建立橘色集章圓環材質
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.56, 32), ringMaterial); // 建立清晰可見的地面圓環
  ring.rotation.x = -Math.PI / 2; // 將圓環平放於地面
  ring.position.set(location.position[0], location.position[1], location.position[2]); // 將圓環置於底色正上方
  ring.userData.stampIndex = index; // 標記圓環所屬的集章編號
  scene.add(ring); // 將圓環加入場景
  return { ...location, collected: false, attempts: 0, ring, fill, position3: new THREE.Vector3(...location.position) }; // 保存地點資料、答題狀態與地面物件
}); // 完成五個地面集章圈
const playerCharacter = makeChibi({ position: [-1.4, 2.35], shirtColor: "#e96f58", hairColor: "#45312c", pantsColor: "#344f68", hat: true, backpack: true, hatColor: "#f2bc48", speed: 0 }); // 建立可由玩家操作的公園導覽員
const createNameTag = (initialName) => { // 建立玩家或遠端角色的暱稱標籤
  const canvas = document.createElement("canvas"); // 建立暱稱文字貼圖畫布
  canvas.width = 512; // 設定暱稱貼圖寬度
  canvas.height = 128; // 設定暱稱貼圖高度
  const context = canvas.getContext("2d"); // 取得暱稱貼圖繪圖環境
  const texture = new THREE.CanvasTexture(canvas); // 將暱稱畫布轉為 Three.js 貼圖
  texture.colorSpace = THREE.SRGBColorSpace; // 以標準螢幕色彩呈現暱稱
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false })); // 建立面向相機的暱稱標籤
  sprite.position.set(0, 2.3, 0); // 將暱稱標籤放在角色頭頂上方
  sprite.scale.set(1.7, 0.43, 1); // 設定暱稱標籤顯示尺寸
  const update = (name) => { // 更新暱稱文字貼圖
    const nickname = Array.from(String(name || "").trim()).slice(0, 12).join(""); // 去除空白並限制最多十二個字
    context.clearRect(0, 0, canvas.width, canvas.height); // 清除上一個暱稱畫面
    if (!nickname) { sprite.visible = false; texture.needsUpdate = true; return; } // 空白暱稱時隱藏標籤
    sprite.visible = true; // 顯示有暱稱的角色標籤
    context.fillStyle = "rgba(248, 253, 252, 0.92)"; // 設定暱稱膠囊底色
    context.strokeStyle = "rgba(255, 255, 255, 0.98)"; // 設定暱稱膠囊外框
    context.lineWidth = 8; // 設定暱稱膠囊外框粗細
    context.beginPath(); // 開始繪製圓角暱稱膠囊
    context.roundRect(8, 8, 496, 112, 52); // 繪製暱稱標籤背景
    context.fill(); // 填滿暱稱標籤背景
    context.stroke(); // 繪製暱稱標籤外框
    context.fillStyle = "#173847"; // 設定暱稱文字顏色
    context.font = 'bold 52px "Noto Sans TC", "Microsoft JhengHei", sans-serif'; // 設定支援繁體中文的暱稱字型
    context.textAlign = "center"; // 將暱稱文字水平置中
    context.textBaseline = "middle"; // 將暱稱文字垂直置中
    context.fillText(nickname, 256, 64, 460); // 將玩家暱稱繪製至標籤
    texture.needsUpdate = true; // 更新 Three.js 暱稱貼圖
  }; // 結束暱稱貼圖更新
  update(initialName); // 繪製初始暱稱
  return { sprite, update }; // 回傳暱稱精靈與更新函式
}; // 結束暱稱標籤建立
const playerNameTag = createNameTag("小旅人"); // 建立玩家角色的暱稱標籤
playerCharacter.add(playerNameTag.sprite); // 將暱稱標籤加入玩家角色
const updatePlayerName = (name) => playerNameTag.update(name); // 更新玩家頭頂暱稱
const pet = new THREE.Group(); // 建立跟隨玩家的寵物群組
pet.position.set(0.52, 0, -0.22); // 將寵物放在玩家身旁
pet.scale.setScalar(0.72); // 將寵物縮放成適合角色比例的大小
const petBody = new THREE.Mesh(new THREE.SphereGeometry(0.2, 9, 7), material("#d89a5b", 0.9)); // 建立寵物身體
petBody.scale.set(1.1, 0.82, 1.28); // 調整寵物身體比例
petBody.position.set(0, 0.36, -0.05); // 將寵物身體放在腳部上方
pet.add(petBody); // 將寵物身體加入群組
const petHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 9, 7), material("#e8b878", 0.88)); // 建立寵物頭部
petHead.position.set(0, 0.43, 0.17); // 將寵物頭部放在身體前方
pet.add(petHead); // 將寵物頭部加入群組
for (const side of [-1, 1]) { // 在寵物頭頂兩側建立耳朵
  const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 5), material("#b8754e", 0.9)); // 建立圓潤的寵物耳朵
  ear.scale.set(0.75, 1.25, 0.62); // 將耳朵調整成直立形狀
  ear.position.set(side * 0.11, 0.55, 0.13); // 將耳朵放在寵物頭部兩側
  pet.add(ear); // 將耳朵加入寵物群組
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), material("#33454a", 0.7)); // 建立寵物眼睛
  eye.position.set(side * 0.06, 0.45, 0.315); // 將眼睛放在寵物臉部前方
  pet.add(eye); // 將眼睛加入寵物群組
  const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.13, 3, 5), material("#b8754e", 0.9)); // 建立寵物腿部
  leg.position.set(side * 0.11, 0.13, 0.025); // 將腿部放在寵物身體下方
  pet.add(leg); // 將腿部加入寵物群組
} // 完成寵物五官與腿部
const petNose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 5), material("#4a3834", 0.8)); // 建立寵物鼻子
petNose.position.set(0, 0.4, 0.325); // 將鼻子放在寵物臉部前端
pet.add(petNose); // 將鼻子加入寵物群組
playerCharacter.add(pet); // 將寵物加入玩家以便跟隨移動
playerCharacter.userData.appearance.pet = pet; // 保存寵物供設定面板切換顯示
updatePlayerName("小旅人"); // 設定預設玩家暱稱
const playerWalk = playerCharacter.userData.walk; // 取得玩家角色的動畫關節資料
playerWalk.isPlayer = true; // 標記玩家角色以便套用方向鍵與自動尋路
playerWalk.isMoving = false; // 設定玩家初始為站立狀態
playerWalk.stepPhase = 0; // 保存玩家手腳擺動的動畫相位
let autoPath = []; // 保存滑鼠點擊或集章標籤產生的自動行走路線
let pathWaypoint = 0; // 保存角色目前追蹤的路線節點
let selectedStampIndex = -1; // 保存目前選取的集章地點
let stampProgressLabel; // 保存左上角的集章進度文字
let locationDescription; // 保存畫面下方的地點說明面板
let locationText; // 保存面板內可更新的地點說明文字
let completionMessage; // 保存集滿五個地點後的完成訊息
let stampLabelHitBoxes = []; // 保存 p5 繪製的集章標籤滑鼠命中範圍
let quizPanel; // 保存數學題目面板
let quizTitle; // 保存目前題目的地點標題
let quizPrompt; // 保存目前題目文字
let quizFeedback; // 保存答題正誤提示
let quizAnswerButtons = []; // 保存四個選項按鈕
let quizContinueButton; // 保存答對後關閉題目面板的按鈕
let activeStampIndex = -1; // 保存目前正在作答的集章點
const bonusQuestion = { question: "9 × 7 = ？", options: ["56", "63", "72", "81"], answer: 1 }; // 設定第六題加碼數學題
let bonusAttempts = 0; // 記錄第六題答錯次數
let bonusCompleted = false; // 記錄第六題是否答對
let correctQuestionCount = 0; // 保存本局累計答對題數
let firstTryCorrectCount = 0; // 保存本局第一次就答對題數
let localPlayerId = ""; // 保存伺服器核發的本機玩家識別碼
let lastPositionSentAt = 0; // 記錄上次同步位置的時間
let multiplayerStatus; // 保存多人連線狀態文字
let multiplayerRankList; // 保存多人排行榜清單
let multiplayerNicknameInput; // 保存多人加入使用的暱稱欄位
let multiplayerCharacterSelect; // 保存多人加入使用的角色編號選單
let multiplayerChatInput; // 保存多人聊天輸入欄位
let multiplayerChatLog; // 保存多人聊天訊息區
const remotePlayers = new Map(); // 以伺服器玩家識別碼保存遠端角色
const remoteAppearances = new Map(); // 以玩家識別碼保存 MP 自訂訊息同步的角色外觀
const remoteOutfits = [ // 為遠端玩家角色編號準備預設外觀
  ["#e96f58", "#45312c"], ["#5798aa", "#38343f"], ["#58ced0", "#303f70"],
  ["#d9ab4e", "#62442f"], ["#7bb47d", "#51382b"], ["#df826d", "#47342f"]
]; // 結束遠端角色外觀設定
const playerRadius = 0.23; // 設定角色在地面的碰撞半徑
const worldMinimum = -13; // 設定尋路網格世界座標起點
const gridSpacing = 0.25; // 設定可通過狹窄橋面的細密尋路格距
const gridSize = 104; // 設定尋路網格的水平與垂直格數
const bridgeLanes = [ // 記錄四座橋的方向、位置與可行走範圍
  { x: -4.4, z: 0, alongX: true }, // 設定西側橋梁行走範圍
  { x: 4.4, z: 0, alongX: true }, // 設定東側橋梁行走範圍
  { x: 0, z: -4.4, alongX: false }, // 設定北側橋梁行走範圍
  { x: 0, z: 4.4, alongX: false } // 設定南側橋梁行走範圍
]; // 結束四座橋梁行走範圍設定
const pointOnWalkSurface = (x, z) => { // 檢查指定地面座標是否位於平台或橋面
  const onPlatform = platformCenters.some(([centerX, centerZ]) => Math.abs(x - centerX) <= 3.3 && Math.abs(z - centerZ) <= 3.3); // 檢查五座方形平台區域
  const onBridge = bridgeLanes.some((bridge) => bridge.alongX ? Math.abs(x - bridge.x) <= 1.1 && Math.abs(z - bridge.z) <= 0.61 : Math.abs(x - bridge.x) <= 0.61 && Math.abs(z - bridge.z) <= 1.1); // 檢查四座橋面區域
  return onPlatform || onBridge; // 只允許平台或橋面內的座標通行
}; // 結束地面可行走範圍判定
const isBlockedByObstacle = (x, z) => walkObstacles.some((obstacle) => { // 檢查座標是否撞上樹木或建築
  if (obstacle.type === "circle") return Math.hypot(x - obstacle.x, z - obstacle.z) < obstacle.radius + playerRadius; // 以圓形半徑避開樹木與圓柱建築
  return Math.abs(x - obstacle.x) < obstacle.halfWidth + playerRadius && Math.abs(z - obstacle.z) < obstacle.halfDepth + playerRadius; // 以擴張方框避開建築邊界
}); // 結束建物與樹木碰撞判定
const canStandAt = (x, z) => { // 確認整個角色碰撞圓都能留在可行走地面
  for (let sample = 0; sample < 8; sample += 1) { // 沿角色周圍取樣避免腳步越出平台或橋面
    const angle = (sample / 8) * Math.PI * 2; // 計算目前地面取樣方向
    if (!pointOnWalkSurface(x + Math.cos(angle) * playerRadius, z + Math.sin(angle) * playerRadius)) return false; // 任一取樣落水即禁止通行
  } // 結束周圍地面取樣
  return !isBlockedByObstacle(x, z); // 地面足夠寬且沒有碰撞障礙時允許通行
}; // 結束角色站立位置判定
const worldToGrid = (x, z) => [ // 將世界位置換算成尋路網格座標
  THREE.MathUtils.clamp(Math.round((x - worldMinimum) / gridSpacing - 0.5), 0, gridSize - 1), // 計算並限制網格 X 座標
  THREE.MathUtils.clamp(Math.round((z - worldMinimum) / gridSpacing - 0.5), 0, gridSize - 1) // 計算並限制網格 Z 座標
]; // 結束世界座標轉網格函式
const gridToWorld = (x, z) => [worldMinimum + (x + 0.5) * gridSpacing, worldMinimum + (z + 0.5) * gridSpacing]; // 將網格中心換回世界座標
const gridIndex = (x, z) => z * gridSize + x; // 將二維網格座標壓成一維索引
const nearestWalkableGrid = (x, z) => { // 尋找距離指定地點最近的可通行網格
  const [originX, originZ] = worldToGrid(x, z); // 將目的地換算成網格起始位置
  for (let radius = 0; radius <= 12; radius += 1) { // 由近至遠逐圈搜尋可用位置
    for (let offsetX = -radius; offsetX <= radius; offsetX += 1) { // 檢查方形搜尋圈的左右位置
      for (let offsetZ = -radius; offsetZ <= radius; offsetZ += 1) { // 檢查方形搜尋圈的上下位置
        if (radius > 0 && Math.max(Math.abs(offsetX), Math.abs(offsetZ)) !== radius) continue; // 只檢查目前搜尋圈的外緣
        const gridX = originX + offsetX; // 計算候選網格 X 座標
        const gridZ = originZ + offsetZ; // 計算候選網格 Z 座標
        if (gridX < 0 || gridZ < 0 || gridX >= gridSize || gridZ >= gridSize) continue; // 略過超出地圖的網格
        const [worldX, worldZ] = gridToWorld(gridX, gridZ); // 取得候選網格中心世界座標
        if (canStandAt(worldX, worldZ)) return gridIndex(gridX, gridZ); // 回傳第一個可安全站立的網格
      } // 結束單圈垂直搜尋
    } // 結束單圈水平搜尋
  } // 結束由近至遠的網格搜尋
  return -1; // 找不到可行走地面時回傳失敗索引
}; // 結束最近可通行網格搜尋
const findWalkPath = (startX, startZ, targetX, targetZ) => { // 以廣度優先搜尋規劃跨平台與橋面的路線
  const start = nearestWalkableGrid(startX, startZ); // 將角色目前位置吸附到安全網格
  const goal = nearestWalkableGrid(targetX, targetZ); // 將點選位置吸附到安全網格
  if (start < 0 || goal < 0) return []; // 起點或終點無法站立時回傳空路線
  if (start === goal) return [gridToWorld(start % gridSize, Math.floor(start / gridSize))]; // 起終點相同時直接回傳目的網格
  const totalCells = gridSize * gridSize; // 計算整張尋路網格的節點數
  const parents = new Int32Array(totalCells); // 建立每個節點的前一個路徑索引
  parents.fill(-2); // 以負二標示尚未造訪的網格
  parents[start] = -1; // 將起點標記為路徑根節點
  const queue = new Int32Array(totalCells); // 建立避免重複配置記憶體的 BFS 佇列
  let queueRead = 0; // 設定佇列讀取位置
  let queueWrite = 0; // 設定佇列寫入位置
  queue[queueWrite] = start; // 將起點放入尋路佇列
  queueWrite += 1; // 前移佇列寫入位置
  const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]]; // 使用四方向節點以避免切角穿越障礙
  while (queueRead < queueWrite && parents[goal] === -2) { // 搜尋直到抵達目標或已無可探索節點
    const current = queue[queueRead]; // 讀取目前處理中的網格
    queueRead += 1; // 前移佇列讀取位置
    const currentX = current % gridSize; // 取得目前網格 X 座標
    const currentZ = Math.floor(current / gridSize); // 取得目前網格 Z 座標
    for (const [stepX, stepZ] of directions) { // 逐一檢查前後左右鄰近網格
      const nextX = currentX + stepX; // 計算相鄰網格 X 座標
      const nextZ = currentZ + stepZ; // 計算相鄰網格 Z 座標
      if (nextX < 0 || nextZ < 0 || nextX >= gridSize || nextZ >= gridSize) continue; // 略過超出網格範圍的位置
      const next = gridIndex(nextX, nextZ); // 將相鄰位置換成一維節點索引
      if (parents[next] !== -2) continue; // 略過已造訪的節點
      const [worldX, worldZ] = gridToWorld(nextX, nextZ); // 取得候選節點中心世界座標
      if (!canStandAt(worldX, worldZ)) continue; // 略過水面、平台邊緣與障礙物
      parents[next] = current; // 記錄從哪個節點抵達此位置
      queue[queueWrite] = next; // 將安全節點加入待搜尋佇列
      queueWrite += 1; // 前移佇列寫入位置
    } // 結束相鄰網格檢查
  } // 結束廣度優先搜尋
  if (parents[goal] === -2) return []; // 沒有連通路線時回傳空結果
  const reversedPath = []; // 建立從目標回溯的網格路線
  for (let node = goal; node >= 0; node = parents[node]) reversedPath.push(gridToWorld(node % gridSize, Math.floor(node / gridSize))); // 依父節點還原整條路線
  reversedPath.reverse(); // 將路線順序反轉成由起點前往目標
  const path = [reversedPath[0]]; // 保留角色目前所在的起點
  for (let point = 1; point < reversedPath.length - 1; point += 1) { // 移除筆直路段上多餘的中間網格
    const previous = reversedPath[point - 1]; // 讀取前一個網格座標
    const current = reversedPath[point]; // 讀取目前網格座標
    const next = reversedPath[point + 1]; // 讀取下一個網格座標
    if (current[0] - previous[0] !== next[0] - current[0] || current[1] - previous[1] !== next[1] - current[1]) path.push(current); // 只在方向轉彎時保留路線節點
  } // 結束直線路徑簡化
  path.push(reversedPath[reversedPath.length - 1]); // 加入路線最終目的地
  return path; // 回傳平滑移動所需的轉彎路線
}; // 結束平台橋梁尋路函式
const requestWalkTo = (x, z) => { // 設定角色自動走向地圖指定位置
  const route = findWalkPath(playerCharacter.position.x, playerCharacter.position.z, x, z); // 尋找起點至目標之間的安全路線
  if (route.length === 0) return false; // 路線不連通時保留原本角色狀態
  autoPath = route; // 套用新的自動行走路線
  pathWaypoint = route.length > 1 ? 1 : 0; // 設定路線下一個轉彎節點
  return true; // 回報已成功安排行走
}; // 結束目的地設定函式
const movePlayer = (deltaX, deltaZ) => { // 移動角色並沿樹木建築邊緣滑行
  const player = playerCharacter.position; // 取得玩家角色目前世界座標
  const nextX = player.x + deltaX; // 計算本影格目標水平位置
  const nextZ = player.z + deltaZ; // 計算本影格目標深度位置
  if (canStandAt(nextX, nextZ)) { player.x = nextX; player.z = nextZ; return true; } // 路徑暢通時直接完成移動
  let moved = false; // 記錄此影格是否沿障礙物邊緣成功滑動
  if (canStandAt(nextX, player.z)) { player.x = nextX; moved = true; } // 碰撞時先嘗試水平分量以沿牆滑行
  if (canStandAt(player.x, nextZ)) { player.z = nextZ; moved = true; } // 再嘗試深度分量以繞過障礙邊緣
  return moved; // 回報是否成功位移
}; // 結束含碰撞滑行的角色移動函式
const updateKeyboardMovement = (p, deltaTime) => { // 將方向鍵輸入轉成目前斜視角的地面移動方向
  const horizontal = Number(p.keyIsDown(p.RIGHT_ARROW)) - Number(p.keyIsDown(p.LEFT_ARROW)); // 計算方向鍵水平輸入
  const vertical = Number(p.keyIsDown(p.UP_ARROW)) - Number(p.keyIsDown(p.DOWN_ARROW)); // 計算方向鍵垂直輸入
  if (horizontal === 0 && vertical === 0) return false; // 沒有方向鍵輸入時不移動
  camera.updateMatrixWorld(); // 取得滑鼠旋轉後最新的相機朝向矩陣
  const screenRight = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0); // 取得相機畫面右方的世界方向
  const screenUp = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1); // 取得相機畫面上方的世界方向
  screenRight.y = 0; // 將畫面右方投影至水平地面
  screenUp.y = 0; // 將畫面上方投影至水平地面
  screenRight.normalize(); // 正規化水平畫面右方方向
  screenUp.normalize(); // 正規化水平畫面上方方向
  const direction = screenRight.multiplyScalar(horizontal).add(screenUp.multiplyScalar(vertical)); // 將方向鍵輸入轉成斜視角地面方向
  if (direction.lengthSq() > 0) direction.normalize(); // 正規化斜向輸入避免對角線加速
  const speed = 2.6 * deltaTime; // 依經過時間計算角色位移距離
  playerWalk.isMoving = movePlayer(direction.x * speed, direction.z * speed); // 套用碰撞滑行並更新角色步行狀態
  if (playerWalk.isMoving) playerCharacter.rotation.y = Math.atan2(direction.x, direction.z); // 讓角色面向方向鍵移動方向
  playerWalk.stepPhase += deltaTime * 10; // 推進方向鍵控制角色的步態相位
  autoPath = []; // 手動操作時取消先前的自動行走路線
  return true; // 回報本影格已使用方向鍵輸入
}; // 結束方向鍵與斜視角轉換
const updateAutoMovement = (deltaTime) => { // 讓角色沿著已規劃的點擊路線前進
  if (autoPath.length === 0) { playerWalk.isMoving = false; return; } // 沒有自動路線時保持站立
  let remaining = 2.25 * deltaTime; // 計算自動尋路每影格可移動距離
  while (remaining > 0 && pathWaypoint < autoPath.length) { // 沿路線消耗本影格移動距離
    const [targetX, targetZ] = autoPath[pathWaypoint]; // 讀取目前追蹤的路線節點
    const offsetX = targetX - playerCharacter.position.x; // 計算到節點的水平距離
    const offsetZ = targetZ - playerCharacter.position.z; // 計算到節點的深度距離
    const distance = Math.hypot(offsetX, offsetZ); // 計算角色到節點的直線距離
    if (distance < 0.06) { pathWaypoint += 1; continue; } // 抵達節點後切換至下一個路線位置
    const step = Math.min(remaining, distance); // 避免移動超過此影格剩餘路程
    const moved = movePlayer((offsetX / distance) * step, (offsetZ / distance) * step); // 以安全碰撞滑行移動角色
    if (!moved) { autoPath = []; playerWalk.isMoving = false; return; } // 路線被阻擋時停止自動移動
    playerCharacter.rotation.y = Math.atan2(offsetX, offsetZ); // 讓角色面向行走方向
    playerWalk.stepPhase += step * 4; // 依移動距離推進步態動畫
    playerWalk.isMoving = true; // 設定角色目前正在行走
    remaining -= step; // 扣除已使用的影格移動距離
  } // 結束本影格自動移動
  if (pathWaypoint >= autoPath.length) { autoPath = []; playerWalk.isMoving = false; } // 抵達終點後清除路線並停止步行動畫
}; // 結束滑鼠點選自動行走更新
const updateStampProgress = () => { // 更新左上角集章與六題答題進度
  const completed = stamps.filter((stamp) => stamp.collected).length; // 計算已答對的集章點數量
  const marks = stamps.map((stamp) => stamp.collected ? "✓" : "○").join("　"); // 以勾號和空心圓標示各集章點
  if (stampProgressLabel) stampProgressLabel.html(`集章 ${completed} / ${stamps.length}　答題 ${correctQuestionCount} / 6<br>${marks}`); // 顯示集章勾號及答題數量
}; // 結束集章進度更新
const showStampQuestion = (index) => { // 顯示抵達集章點後的數學選擇題
  const stamp = stamps[index]; // 讀取目前集章點的題目資料
  if (!stamp || stamp.collected || activeStampIndex !== -1) return; // 略過無效、已答對或正在作答的題目
  activeStampIndex = index; // 設定目前作答的集章點
  selectedStampIndex = index; // 標記目前選取的地點
  quizTitle.html(`${String(index + 1).padStart(2, "0")}　${stamp.name}`); // 顯示集章點名稱
  quizPrompt.html(stamp.question); // 顯示數學題目
  quizFeedback.html(""); // 清除前一題的答題結果
  quizFeedback.removeClass("incorrect"); // 清除錯誤提示樣式
  quizAnswerButtons.forEach((button, optionIndex) => { button.html(`${String.fromCharCode(65 + optionIndex)}.　${stamp.options[optionIndex]}`); button.show(); }); // 顯示四個新選項
  quizContinueButton.hide(); // 尚未答對前隱藏繼續按鈕
  quizPanel.show(); // 顯示數學題目面板
}; // 結束數學題目顯示
const emitMultiplayerProgress = () => { // 將本機六題答題進度同步至全班共用伺服器
  if (window.MP && MP.joined) MP.progress(correctQuestionCount, firstTryCorrectCount); // 使用老師 MP API 回報答對題數與首次答對題數
}; // 結束多人答題進度同步
const submitStampAnswer = (optionIndex) => { // 檢查選擇題答案並更新集章與多人進度
  const isBonus = activeStampIndex === -2; // 判斷目前是否正在回答第六題加碼題
  const stamp = isBonus ? null : stamps[activeStampIndex]; // 取得目前集章題目或加碼題狀態
  if ((!isBonus && (!stamp || stamp.collected)) || (isBonus && bonusCompleted)) return; // 略過已完成或無效的答題操作
  const question = isBonus ? bonusQuestion : stamp; // 取得目前題目的選項與正確答案
  const previousAttempts = isBonus ? bonusAttempts : stamp.attempts; // 取得目前題目的錯誤次數
  if (optionIndex !== question.answer) { // 判斷玩家是否選錯
    if (isBonus) bonusAttempts += 1; else stamp.attempts += 1; // 記錄本題答錯次數
    quizFeedback.html("✗ 答錯了，再試一次！"); // 顯示叉號並允許重選
    quizFeedback.addClass("incorrect"); // 將錯誤提示標示為紅色
    return; // 保留題目供玩家再次作答
  } // 結束錯誤答案處理
  if (isBonus) bonusCompleted = true; // 記錄第六題加碼題答對
  if (!isBonus) { // 集章點題目答對後填滿地圖圓圈
    stamp.collected = true; // 記錄此集章點已答對
    stamp.fill.position.y = stamp.position[1] + 0.005; // 將實心圓放在空心圓圈上方
    stamp.fill.material.transparent = false; // 讓答對後的橘色圓點完全不透明
    stamp.fill.material.opacity = 1; // 顯示實心橘色圓點
    stamp.fill.material.depthWrite = true; // 讓實心圓正確遮擋其後方物件
  } // 結束集章圓圈完成狀態
  correctQuestionCount += 1; // 累加本局答對題數
  if (previousAttempts === 0) firstTryCorrectCount += 1; // 記錄第一次就答對的題目
  updateStampProgress(); // 更新左上角答對進度
  emitMultiplayerProgress(); // 將新答題進度同步到伺服器排行榜
  quizFeedback.removeClass("incorrect"); // 移除錯誤提示樣式
  if (isBonus) { // 處理第六題加碼題答對
    if (completionMessage) completionMessage.html("🎉 六題全部答對，多人探索完成！"); // 顯示六題全對完成訊息
    quizFeedback.html("✓ 答對了！本局挑戰完成。"); // 顯示最後一題正確回饋
    quizAnswerButtons.forEach((button) => button.hide()); // 答對後隱藏選項避免重複作答
    quizContinueButton.show(); // 顯示返回探索的按鈕
    return; // 結束加碼題答題流程
  } // 結束第六題完成處理
  if (locationText) locationText.html(`<strong>${String(activeStampIndex + 1).padStart(2, "0")}　${stamp.name}</strong><br>${stamp.description}`); // 顯示答對地點的簡介
  if (stamps.every((item) => item.collected)) { // 判斷五個地圖集章點是否全部完成
    if (completionMessage) completionMessage.html("五個地圖集章完成！再答一題完成多人挑戰。"); // 提示尚有最後一題加碼挑戰
    activeStampIndex = -2; // 切換至不對應新地圖點的第六題
    quizTitle.html("加碼挑戰　06"); // 顯示最後一題標題
    quizPrompt.html(bonusQuestion.question); // 顯示第六題數學問題
    quizAnswerButtons.forEach((button, optionIndex) => { button.html(`${String.fromCharCode(65 + optionIndex)}.　${bonusQuestion.options[optionIndex]}`); button.show(); }); // 顯示第六題四個選項
    quizFeedback.html("✓ 前五題全對，再答對最後一題即可完成多人挑戰。"); // 提示目前累積進度
    quizContinueButton.hide(); // 答對第六題前不允許關閉挑戰面板
    return; // 等待玩家完成第六題
  } // 結束五個地圖集章點完成處理
  quizFeedback.html("✓ 答對了！集章完成。"); // 顯示正確答案回饋
  quizAnswerButtons.forEach((button) => button.hide()); // 答對後隱藏選項避免重複作答
  quizContinueButton.show(); // 顯示返回探索的按鈕
}; // 結束答題與集章狀態更新
const collectReachedStamps = () => { // 檢查玩家是否走進尚未答題的集章圈
  if (activeStampIndex !== -1) return; // 題目開啟時先完成作答再繼續探索
  const reachedIndex = stamps.findIndex((stamp) => !stamp.collected && Math.hypot(playerCharacter.position.x - stamp.position[0], playerCharacter.position.z - stamp.position[2]) <= 0.62); // 找出玩家抵達的未完成集章點
  if (reachedIndex !== -1) showStampQuestion(reachedIndex); // 抵達後出示該地點的數學題目
}; // 結束集章點抵達判定
const setMultiplayerStatus = (message, isError = false) => { // 更新多人連線狀態訊息
  if (!multiplayerStatus) return; // 介面尚未建立時略過狀態更新
  multiplayerStatus.elt.textContent = message; // 以純文字顯示伺服器訊息避免解讀 HTML
  multiplayerStatus.removeClass("error"); // 清除先前的錯誤顏色
  if (isError) multiplayerStatus.addClass("error"); // 發生錯誤時套用醒目樣式
}; // 結束多人連線狀態更新
const getPlayerAppearance = () => { // 取得本機玩家目前的外觀設定
  const appearance = playerCharacter.userData.appearance; // 讀取本機角色目前自訂外觀
  return { shirtColor: `#${appearance.shirt.color.getHexString()}`, hairColor: `#${appearance.hair.color.getHexString()}`, hat: appearance.hat.visible, backpack: appearance.backpack.visible, pet: appearance.pet.visible }; // 回傳 MP 自訂訊息使用的外觀資料
}; // 結束本機玩家外觀資料整理
const broadcastPlayerAppearance = () => { // 將本機角色外觀同步給其他玩家
  if (window.MP && MP.joined) MP.send("appearance", getPlayerAppearance()); // 透過 MP.send 傳送自訂外觀訊息
}; // 結束本機玩家外觀同步
const appendChatMessage = (message) => { // 將伺服器聊天訊息安全加入聊天視窗
  if (!multiplayerChatLog || !message) return; // 聊天介面未建立或訊息無效時略過
  const item = document.createElement("li"); // 建立單則聊天訊息
  const name = typeof message.name === "string" ? message.name : "系統"; // 取得伺服器提供的發訊者名稱
  const text = typeof message.text === "string" ? message.text : ""; // 取得伺服器提供的純文字內容
  item.textContent = message.sys ? text : `${name}：${text}`; // 以純文字呈現內容避免執行訊息中的 HTML
  multiplayerChatLog.elt.appendChild(item); // 將訊息加入聊天清單
  while (multiplayerChatLog.elt.children.length > 30) multiplayerChatLog.elt.firstElementChild.remove(); // 限制畫面只保留最近三十則訊息
  multiplayerChatLog.elt.scrollTop = multiplayerChatLog.elt.scrollHeight; // 捲動至最新聊天訊息
}; // 結束聊天訊息顯示
const sendJoinRequest = () => { // 依暱稱及角色編號連接老師的多人伺服器
  if (!window.MP || !multiplayerNicknameInput || !multiplayerCharacterSelect) { setMultiplayerStatus("找不到老師提供的 mp.js，請確認 GitHub Pages 可載入伺服器。", true); return; } // 缺少 MP 工具時清楚提示
  const nickname = multiplayerNicknameInput.value().trim(); // 讀取玩家暱稱並移除前後空白
  const look = Number(multiplayerCharacterSelect.value()); // 讀取 MP 角色外觀編號
  updatePlayerName(nickname); // 即時更新本機角色頭頂暱稱
  setMultiplayerStatus("正在加入全班共用伺服器…"); // 提示玩家正在重新加入
  MP.connect(SERVER_URL, { name: nickname, look, room: "" }); // 依老師 MP API 加入預設 GitHub Pages 共用房間
}; // 結束多人遊戲加入要求
const createRemotePet = () => { // 為遠端玩家建立簡潔的跟隨寵物
  const companion = new THREE.Group(); // 建立遠端寵物群組
  companion.position.set(0.52, 0, -0.22); // 將遠端寵物放在玩家身旁
  companion.scale.setScalar(0.72); // 將遠端寵物縮放成角色比例
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 9, 7), material("#d89a5b", 0.9)); // 建立遠端寵物身體
  body.scale.set(1.1, 0.82, 1.28); // 調整遠端寵物身體比例
  body.position.set(0, 0.36, -0.05); // 將遠端寵物身體放在腳部上方
  companion.add(body); // 將寵物身體加入遠端寵物群組
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 9, 7), material("#e8b878", 0.88)); // 建立遠端寵物頭部
  head.position.set(0, 0.43, 0.17); // 將遠端寵物頭部放在身體前方
  companion.add(head); // 將寵物頭部加入遠端寵物群組
  return companion; // 回傳遠端寵物供角色加入
}; // 結束遠端寵物建立
const updateRemotePlayers = (players) => { // 依伺服器同步資料建立或更新其他玩家角色
  if (!Array.isArray(players)) return; // 忽略格式錯誤的位置快照
  const onlineIds = new Set(); // 記錄目前仍在線上的遠端玩家
  players.forEach((player) => { // 逐一處理伺服器傳來的玩家位置
    if (!player || typeof player.id !== "string" || player.id === localPlayerId || player.me || !Number.isInteger(player.look) || !Number.isFinite(player.x) || !Number.isFinite(player.z)) return; // 略過本機玩家與格式錯誤資料
    onlineIds.add(player.id); // 標記遠端玩家仍在線上
    let remote = remotePlayers.get(player.id); // 查找已建立的遠端角色
    const outfit = remoteOutfits[player.look] || remoteOutfits[0]; // 依 MP look 編號選擇遠端角色配色
    const appearance = remoteAppearances.get(player.id) || {}; // 取得 MP 自訂訊息同步的外觀或預設設定
    const shirtColor = appearance.shirtColor || outfit[0]; // 使用玩家自訂上衣顏色或角色預設色
    const hairColor = appearance.hairColor || outfit[1]; // 使用玩家自訂頭髮顏色或角色預設色
    const hasHat = typeof appearance.hat === "boolean" ? appearance.hat : player.look % 2 === 0; // 取得帽子顯示狀態
    const hasBackpack = typeof appearance.backpack === "boolean" ? appearance.backpack : player.look % 3 === 0; // 取得背包顯示狀態
    const hasPet = appearance.pet === true; // 取得寵物顯示狀態
    if (!remote) { // 首次看見此玩家時建立其角色模型
      const character = makeChibi({ position: [player.x, player.z], shirtColor, hairColor, hat: true, backpack: true, hatColor: "#e5b64a", speed: 0 }); // 建立浮島中的遠端玩家角色
      character.userData.walk.isPlayer = true; // 停止遠端角色自動沿島上居民路線行走
      character.userData.walk.isMoving = false; // 設定遠端角色初始為站立
      character.userData.walk.stepPhase = 0; // 初始化遠端角色步態
      character.userData.appearance.hat.visible = hasHat; // 套用遠端玩家帽子設定
      character.userData.appearance.backpack.visible = hasBackpack; // 套用遠端玩家背包設定
      const nameTag = createNameTag(player.name); // 建立遠端角色暱稱標籤
      character.add(nameTag.sprite); // 將暱稱顯示在遠端角色頭頂
      remote = { character, nameTag, targetX: player.x, targetZ: player.z, facing: player.r || 0, pet: null }; // 保存遠端角色模型與同步目標
      remotePlayers.set(player.id, remote); // 記錄遠端玩家角色
    } // 結束遠端角色首次建立
    remote.targetX = player.x; // 更新遠端角色目標水平座標
    remote.targetZ = player.z; // 更新遠端角色目標深度座標
    remote.facing = Number.isFinite(player.r) ? player.r : 0; // 更新遠端角色面向角度
    remote.character.userData.appearance.shirt.color.set(shirtColor); // 更新遠端玩家上衣配色
    remote.character.userData.appearance.hair.color.set(hairColor); // 更新遠端玩家頭髮配色
    remote.character.userData.appearance.hat.visible = hasHat; // 更新遠端玩家帽子顯示
    remote.character.userData.appearance.backpack.visible = hasBackpack; // 更新遠端玩家背包顯示
    if (hasPet && !remote.pet) { remote.pet = createRemotePet(); remote.character.add(remote.pet); } // 玩家帶寵物時加入遠端寵物模型
    if (!hasPet && remote.pet) { remote.character.remove(remote.pet); remote.pet = null; } // 玩家不帶寵物時移除遠端寵物模型
    remote.nameTag.update(player.name); // 同步更新遠端角色暱稱
  }); // 完成目前所有遠端玩家更新
  for (const [id, remote] of remotePlayers) { // 移除已離線玩家的場景角色
    if (onlineIds.has(id)) continue; // 保留仍在線上的玩家
    scene.remove(remote.character); // 從浮島場景移除離線玩家角色
    const walkerIndex = walkers.indexOf(remote.character.userData.walk); // 找出離線角色的步態更新項目
    if (walkerIndex !== -1) walkers.splice(walkerIndex, 1); // 停止更新已離線角色的動畫
    remotePlayers.delete(id); // 清除離線玩家快取
  } // 完成離線玩家清理
}; // 結束遠端玩家同步
const updateRemotePlayerMotion = (deltaTime) => { // 平滑更新遠端玩家位置與行走動畫
  const smoothing = 1 - Math.exp(-14 * deltaTime); // 依影格時間計算位置平滑係數
  remotePlayers.forEach((remote) => { // 逐一平滑移動遠端角色
    const character = remote.character; // 讀取遠端角色模型
    const distance = Math.hypot(remote.targetX - character.position.x, remote.targetZ - character.position.z); // 計算遠端角色與目標位置的距離
    character.position.x = THREE.MathUtils.lerp(character.position.x, remote.targetX, smoothing); // 平滑更新遠端角色水平位置
    character.position.z = THREE.MathUtils.lerp(character.position.z, remote.targetZ, smoothing); // 平滑更新遠端角色深度位置
    character.rotation.y = remote.facing; // 依伺服器資料更新遠端角色面向
    character.userData.walk.isMoving = distance > 0.035; // 只有移動時播放遠端角色步態
  }); // 完成遠端角色位置更新
}; // 結束遠端玩家移動動畫
const updateMultiplayerRank = (rankings) => { // 更新多人遊戲排行榜
  if (!multiplayerRankList) return; // 排行榜介面尚未準備好時略過
  const list = multiplayerRankList.elt; // 取得原生排行榜清單元素
  list.replaceChildren(); // 清除上一份排行榜內容
  const entries = Array.isArray(rankings) ? rankings : rankings && Array.isArray(rankings.players) ? rankings.players : []; // 讀取 MP 排行榜中的玩家清單
  entries.forEach((player) => { // 逐一建立玩家排名項目
    const item = document.createElement("li"); // 建立單一排名清單項目
    const name = player.name || player.nickname || "玩家"; // 取得 MP 排行榜中的玩家名稱
    const progress = Number.isFinite(player.n) ? player.n : Number.isFinite(player.correctCount) ? player.correctCount : 0; // 取得排行榜中的答題進度
    item.textContent = `${name}：${player.done ? "已完成" : `${progress} / 6 題`}`; // 以純文字呈現玩家成績
    list.appendChild(item); // 將排名項目加入排行榜
  }); // 完成排行榜繪製
}; // 結束多人排行榜更新
const initializeMultiplayer = () => { // 初始化老師 MP 共用多人連線工具
  if (!window.MP) { setMultiplayerStatus("無法載入老師提供的 mp.js，請確認伺服器網址可連線。", true); return; } // 找不到 MP 工具時明確顯示載入錯誤
  MP.on("status", (status, message) => { setMultiplayerStatus(message || status, status === "error" || status === "offline"); }); // 顯示 MP 狀態事件回報
  MP.on("welcome", (info) => { localPlayerId = info.id; broadcastPlayerAppearance(); emitMultiplayerProgress(); }); // 收到 MP 加入確認後同步外觀與題目進度
  MP.on("players", (players) => { updateRemotePlayers(players); updateMultiplayerRank(players); }); // 同步遠端角色與全班即時答題進度
  MP.on("rank", updateMultiplayerRank); // 接收老師伺服器排行榜資料
  MP.on("chat", appendChatMessage); // 接收 MP 聊天訊息
  MP.onMessage("appearance", (appearance, from) => { // 接收其他玩家透過 MP.send 傳送的自訂外觀
    if (typeof from !== "string" || !appearance || typeof appearance !== "object") return; // 忽略格式錯誤的自訂訊息
    const validColor = (value) => typeof value === "string" && /^#[\da-f]{6}$/iu.test(value); // 驗證自訂外觀顏色
    if (!validColor(appearance.shirtColor) || !validColor(appearance.hairColor) || typeof appearance.hat !== "boolean" || typeof appearance.backpack !== "boolean" || typeof appearance.pet !== "boolean") return; // 忽略不完整或無效的角色外觀
    remoteAppearances.set(from, appearance); // 保存遠端玩家外觀
    if (MP.players) updateRemotePlayers([...MP.players.values()]); // 立即套用到已建立的遠端角色
  }); // 結束自訂外觀訊息接收
  const nickname = multiplayerNicknameInput.value().trim() || "小旅人"; // 取得預設或自訂玩家暱稱
  const look = Number(multiplayerCharacterSelect.value()); // 取得目前選擇的 MP 角色外觀編號
  MP.connect(SERVER_URL, { name: nickname, look, room: "" }); // 自動連接老師全班共用伺服器與預設房間
}; // 結束多人連線初始化
const raycaster = new THREE.Raycaster(); // 建立平台點選判定工具
const pointer = new THREE.Vector2(); // 建立滑鼠或觸控座標容器
renderer.domElement.addEventListener("pointerdown", (event) => { // 監聽場景點擊以選取平台
  if (event.button !== 0 || event.target !== renderer.domElement) return; // 忽略非主要按鍵或非場景畫布事件
  for (const label of stampLabelHitBoxes) { // 優先判斷點擊位置是否落在 p5 繪製的集章標籤
    if (event.clientX >= label.left && event.clientX <= label.right && event.clientY >= label.top && event.clientY <= label.bottom) { // 檢查游標是否進入標籤膠囊範圍
      const stamp = stamps[label.index]; // 取得被點選標籤所屬地點
      selectedStampIndex = label.index; // 設定目前要前往的集章地點
      if (locationText) locationText.html(`<strong>${String(label.index + 1).padStart(2, "0")}　${stamp.name}</strong><br>${stamp.description}`); // 點選標籤後立即顯示地點說明
      requestWalkTo(stamp.position[0], stamp.position[2]); // 規劃路線並讓角色前往該集章圈
      return; // 標籤點擊不再執行地面射線判定
    } // 結束標籤命中檢查
  } // 結束所有集章標籤檢查
  const bounds = renderer.domElement.getBoundingClientRect(); // 取得 WebGL 畫布在視窗中的實際邊界
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1; // 將畫布水平座標換算成標準裝置座標
  pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1; // 將畫布垂直座標換算成標準裝置座標
  raycaster.setFromCamera(pointer, camera); // 從相機穿過游標位置建立射線
  const intersections = raycaster.intersectObjects(walkableMeshes, false); // 僅對平台與橋面執行地面射線判定
  const groundHit = intersections.find((intersection) => canStandAt(intersection.point.x, intersection.point.z)); // 忽略平台外緣與障礙物內部的落點
  if (groundHit) requestWalkTo(groundHit.point.x, groundHit.point.z); // 尋路並讓角色走向有效地面點
}, { passive: true }); // 使用被動事件監聽器保持觸控操作流暢
const resizeScene = () => { // 配合視窗變化更新正交相機與畫布
  const aspect = window.innerWidth / window.innerHeight; // 計算目前視窗長寬比例
  const viewHeight = 32; // 配合擴大的主題島群維持完整正交視野
  camera.left = (-viewHeight * aspect) / 2; // 依比例更新相機左側視界
  camera.right = (viewHeight * aspect) / 2; // 依比例更新相機右側視界
  camera.top = viewHeight / 2; // 更新相機上側視界
  camera.bottom = -viewHeight / 2; // 更新相機下側視界
  camera.updateProjectionMatrix(); // 套用正交相機視野變更
  renderer.setSize(window.innerWidth, window.innerHeight); // 重新調整 3D 畫布大小
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 依裝置像素比保持清晰度
}; // 結束場景尺寸更新函式
window.addEventListener("resize", resizeScene); // 在視窗尺寸變更時調整場景
resizeScene(); // 初次載入時依照目前視窗比例設定正交相機視野
const updateCameraFollow = (deltaTime) => { // 平滑移動相機與控制器目標追蹤玩家
  const focus = playerCharacter.position.clone(); // 以玩家所在位置作為相機追蹤基準
  focus.y += 0.85; // 將視線抬高至角色身體附近
  const followAmount = 1 - Math.exp(-5.2 * deltaTime); // 依影格時間計算穩定平滑係數
  const offset = focus.sub(controls.target).multiplyScalar(followAmount); // 計算相機與追蹤目標的平滑位移量
  controls.target.add(offset); // 平滑移動相機環繞中心
  camera.position.add(offset); // 同步平移相機以保持目前斜視角度
}; // 結束相機平滑追蹤
const updatePlayer = (p, deltaTime) => { // 在 p5 主迴圈中更新玩家輸入、路線與集章狀態
  controls.update(); // 先套用使用者相機拖曳或自動旋轉操作
  const keyboardUsed = activeStampIndex === -1 && updateKeyboardMovement(p, deltaTime); // 題目開啟時暫停方向鍵移動
  if (activeStampIndex === -1 && !keyboardUsed) updateAutoMovement(deltaTime); // 題目開啟時暫停自動行走
  if (activeStampIndex !== -1) { autoPath = []; playerWalk.isMoving = false; } // 作答期間停在集章點
  collectReachedStamps(); // 偵測角色是否進入任一集章圓圈
  updateRemotePlayerMotion(deltaTime); // 平滑更新其他玩家角色的位置與步態
  if (window.MP && MP.joined && p.millis() - lastPositionSentAt >= 100) { // 依 MP 節流規格每 0.1 秒回報本機位置
    MP.move(playerCharacter.position.x, playerCharacter.position.z, playerCharacter.rotation.y); // 使用老師 MP API 傳送位置及面向
    lastPositionSentAt = p.millis(); // 記錄本次位置同步時間
  } // 結束定時玩家位置同步
  updateCameraFollow(deltaTime); // 平滑追蹤角色目前位置
  controls.update(); // 套用相機追蹤後的控制器狀態
  animateWalk(walkers, p.millis() / 1000); // 在 p5 主迴圈中更新玩家與島民步態
  renderer.render(scene, camera); // 在 p5 主迴圈中繪製 three.js 場景
}; // 結束玩家與場景更新
const drawStampLabels = (p) => { // 使用 p5 畫出漂浮於集章圈上方的白色膠囊標籤
  stampLabelHitBoxes = []; // 清除上一影格的標籤點擊範圍
  p.push(); // 隔離標籤繪圖樣式避免影響其他 HUD
  p.rectMode(p.CENTER); // 以標籤中心定位膠囊矩形
  p.textAlign(p.CENTER, p.CENTER); // 將標籤文字水平與垂直置中
  p.textSize(12); // 設定集章標籤文字大小
  stamps.forEach((stamp, index) => { // 逐一投影並繪製五個集章地點標籤
    const anchor = stamp.position3.clone(); // 複製集章地點的三維座標
    anchor.y += 1.65; // 將白色標籤浮在地面集章圈上方
    anchor.project(camera); // 將地點三維座標投影至目前攝影機畫面
    if (anchor.z < -1 || anchor.z > 1) return; // 略過目前位於攝影機視野外的標籤
    const x = (anchor.x * 0.5 + 0.5) * p.width; // 將標準化水平座標換算成 p5 畫布位置
    const y = (-anchor.y * 0.5 + 0.5) * p.height; // 將標準化垂直座標換算成 p5 畫布位置
    const title = `${String(index + 1).padStart(2, "0")}　${stamp.name}`; // 組合集章編號與地點名稱
    const width = Math.max(112, p.textWidth(title) + 26); // 依標籤文字計算膠囊寬度
    const height = 30; // 設定白色膠囊標籤固定高度
    if (x + width / 2 < 0 || x - width / 2 > p.width || y + height / 2 < 0 || y - height / 2 > p.height) return; // 略過完全位於畫布外的地點標籤
    p.drawingContext.shadowColor = "rgba(33, 73, 78, 0.22)"; // 為標籤陰影設定柔和色彩
    p.drawingContext.shadowBlur = 12; // 柔化白色標籤周圍陰影
    p.drawingContext.shadowOffsetY = 3; // 讓標籤帶有輕微漂浮感
    p.stroke(stamp.collected ? "#47b96b" : index === selectedStampIndex ? "#f28a32" : "#ffffff"); // 以綠色或橘色邊線標記已完成或已選地點
    p.strokeWeight(stamp.collected || index === selectedStampIndex ? 2 : 1); // 加粗目前選取或已集章地點的邊線
    p.fill(255, 250); // 使用不透明白色標籤底色
    p.rect(x, y, width, height, height / 2); // 繪製白色圓角膠囊標籤
    p.drawingContext.shadowColor = "transparent"; // 清除陰影避免擴散至後續文字
    p.drawingContext.shadowBlur = 0; // 重設文字陰影模糊量
    p.drawingContext.shadowOffsetY = 0; // 重設文字陰影偏移量
    p.fill(stamp.collected ? "#358953" : "#35535a"); // 已集章時以綠色顯示文字
    p.text(title, x, y + 0.5); // 在白色膠囊中央繪製編號與地名
    stampLabelHitBoxes.push({ index, left: x - width / 2, right: x + width / 2, top: y - height / 2, bottom: y + height / 2 }); // 記錄標籤位置供場景點擊命中
  }); // 完成全部集章標籤繪製
  p.pop(); // 還原標籤繪圖前的 p5 狀態
}; // 結束 p5 集章標籤繪製
new p5((p) => { // 使用 p5.js 建立場景資訊與操作介面
  let stampProgress; // 保存左上角的集章進度元素
  let rotateButton; // 保存自動旋轉按鈕供更新文字
  p.setup = () => { // 初始化 p5 介面與透明 HUD 畫布
    p.createCanvas(window.innerWidth, window.innerHeight); // 建立覆蓋全螢幕的透明 HUD 畫布
    p.clear(); // 清除畫布背景以顯示底層 3D 場景
    const layer = p.createDiv(""); // 建立 p5 介面定位容器
    layer.class("ui-layer"); // 指定介面容器樣式類別
    const brand = p.createDiv(""); // 建立左上角場景介紹卡
    brand.class("brand-card"); // 套用場景介紹卡外觀
    brand.parent(layer); // 將介紹卡放入 p5 介面容器
    const eyebrow = p.createP("FLOATING ISLANDS  /  05"); // 建立五座浮島主題場景標籤
    eyebrow.class("eyebrow"); // 套用分類標籤樣式
    eyebrow.parent(brand); // 將分類標籤放入介紹卡
    const title = p.createElement("h1", "雲間浮島群"); // 建立繁體中文場景標題
    title.class("brand-title"); // 套用場景標題樣式
    title.parent(brand); // 將標題放入介紹卡
    const note = p.createP("從中央公園出發，漫遊雙城、科技城與田園農村。"); // 建立五島主題簡介文字
    note.class("brand-note"); // 套用介紹文字樣式
    note.parent(brand); // 將簡介放入介紹卡
    const characterPanel = p.createDiv(""); // 建立玩家角色設定面板
    characterPanel.class("character-card"); // 套用角色設定卡外觀
    characterPanel.parent(layer); // 將角色設定卡放入介面容器
    const characterHeading = p.createElement("h2", "打造你的角色"); // 建立角色設定標題
    characterHeading.class("control-heading"); // 套用面板標題樣式
    characterHeading.parent(characterPanel); // 將標題放入角色設定卡
    const nicknameLabel = p.createElement("label", "玩家暱稱"); // 建立暱稱欄位標籤
    nicknameLabel.class("field-label"); // 套用欄位標籤樣式
    nicknameLabel.parent(characterPanel); // 將暱稱標籤放入角色設定卡
    const nicknameInput = p.createInput("小旅人", "text"); // 建立玩家暱稱輸入欄位
    nicknameInput.class("text-input"); // 套用文字輸入欄位樣式
    nicknameInput.attribute("maxlength", "24"); // 預留最多十二個雙位元 Unicode 字元的輸入空間
    nicknameInput.attribute("aria-label", "玩家暱稱"); // 提供暱稱欄位的輔助標籤
    nicknameInput.parent(characterPanel); // 將暱稱欄位放入角色設定卡
    multiplayerNicknameInput = nicknameInput; // 保存暱稱欄位供多人加入使用
    nicknameInput.input(() => { // 輸入時更新角色暱稱並限制為十二個 Unicode 字元
      const nickname = Array.from(nicknameInput.value()).slice(0, 12).join(""); // 依 Unicode 字元數裁切暱稱
      if (nickname !== nicknameInput.value()) nicknameInput.value(nickname); // 超過限制時修正欄位內容
      updatePlayerName(nickname); // 即時更新角色頭頂暱稱
    }); // 結束暱稱欄位事件
    const characterLabel = p.createElement("label", "角色編號"); // 建立多人角色選單標籤
    characterLabel.class("field-label"); // 套用欄位標籤樣式
    characterLabel.parent(characterPanel); // 將角色標籤放入設定卡
    multiplayerCharacterSelect = p.createSelect(); // 建立多人角色編號選單
    multiplayerCharacterSelect.class("text-input"); // 沿用文字輸入欄位外觀
    ["角色 1・暖橘", "角色 2・湖水藍", "角色 3・青綠", "角色 4・金黃", "角色 5・草綠", "角色 6・珊瑚紅"].forEach((label, index) => multiplayerCharacterSelect.option(label, String(index))); // 提供伺服器支援的六種角色編號
    multiplayerCharacterSelect.selected("0"); // 預設選取第一種角色
    multiplayerCharacterSelect.attribute("aria-label", "多人遊戲角色編號"); // 提供角色選單的輔助標籤
    multiplayerCharacterSelect.parent(characterPanel); // 將角色選單放入設定卡
    const joinButton = p.createButton("加入／更新多人角色"); // 建立多人遊戲加入按鈕
    joinButton.class("control-button primary"); // 套用主要按鈕樣式
    joinButton.parent(characterPanel); // 將加入按鈕放入角色設定卡
    joinButton.mousePressed(sendJoinRequest); // 以目前暱稱和 look 編號重新加入 MP 房間
    multiplayerStatus = p.createP("正在連線至多人伺服器…"); // 建立即時連線狀態文字
    multiplayerStatus.class("multiplayer-status"); // 套用多人狀態樣式
    multiplayerStatus.parent(characterPanel); // 將狀態文字放入設定卡
    const rankHeading = p.createElement("h3", "多人排行榜"); // 建立排行榜標題
    rankHeading.class("control-heading multiplayer-heading"); // 套用多人區塊標題樣式
    rankHeading.parent(characterPanel); // 將排行榜標題放入設定卡
    multiplayerRankList = p.createElement("ol", ""); // 建立多人排行榜清單
    multiplayerRankList.class("multiplayer-rank"); // 套用排行榜清單樣式
    multiplayerRankList.parent(characterPanel); // 將排行榜清單放入設定卡
    const chatHeading = p.createElement("h3", "全班聊天"); // 建立多人聊天標題
    chatHeading.class("control-heading multiplayer-heading"); // 套用多人區塊標題樣式
    chatHeading.parent(characterPanel); // 將聊天標題放入設定卡
    multiplayerChatLog = p.createElement("ul", ""); // 建立聊天訊息清單
    multiplayerChatLog.class("multiplayer-chat-log"); // 套用聊天訊息區樣式
    multiplayerChatLog.attribute("aria-live", "polite"); // 讓輔助技術讀出最新聊天訊息
    multiplayerChatLog.parent(characterPanel); // 將聊天訊息區放入設定卡
    multiplayerChatInput = p.createInput("", "text"); // 建立多人聊天文字輸入欄
    multiplayerChatInput.class("text-input"); // 套用文字欄位樣式
    multiplayerChatInput.attribute("maxlength", "120"); // 限制單則聊天訊息長度
    multiplayerChatInput.attribute("placeholder", "輸入訊息…"); // 提示玩家輸入聊天內容
    multiplayerChatInput.attribute("aria-label", "多人聊天訊息"); // 提供聊天欄位的輔助標籤
    multiplayerChatInput.parent(characterPanel); // 將聊天輸入欄放入設定卡
    const chatButton = p.createButton("傳送訊息"); // 建立聊天傳送按鈕
    chatButton.class("control-button"); // 套用一般按鈕樣式
    chatButton.parent(characterPanel); // 將聊天按鈕放入設定卡
    const sendChatMessage = () => { // 透過老師 MP API 傳送聊天訊息
      const text = multiplayerChatInput.value().trim(); // 讀取並清理聊天文字
      if (!text) return; // 忽略空白訊息
      if (!window.MP || !MP.joined) { setMultiplayerStatus("請先連上多人伺服器再聊天。", true); return; } // 未連線時顯示明確提示
      MP.chat(text); // 使用 MP.chat 傳送全班聊天訊息
      multiplayerChatInput.value(""); // 清空已傳送的訊息輸入欄
    }; // 結束聊天訊息傳送
    chatButton.mousePressed(sendChatMessage); // 點擊按鈕傳送聊天訊息
    multiplayerChatInput.elt.addEventListener("keydown", (event) => { if (event.key === "Enter") sendChatMessage(); }); // 按 Enter 傳送聊天訊息
    const makeColorField = (labelText, initialColor, onChange) => { // 建立可共用的角色色彩設定欄位
      const row = p.createDiv(""); // 建立單一色彩欄位列
      row.class("color-row"); // 套用色彩欄位排列樣式
      row.parent(characterPanel); // 將色彩欄位列放入角色設定卡
      const label = p.createElement("label", labelText); // 建立色彩欄位標籤
      label.class("field-label"); // 套用欄位標籤樣式
      label.parent(row); // 將標籤放入欄位列
      const picker = p.createColorPicker(initialColor); // 建立角色色彩選擇器
      picker.class("color-input"); // 套用色彩選擇器樣式
      picker.attribute("aria-label", labelText); // 提供色彩選擇器的輔助標籤
      picker.parent(row); // 將色彩選擇器放入欄位列
      picker.input(() => { onChange(picker.value()); broadcastPlayerAppearance(); }); // 選色時更新角色材質並同步至其他玩家
    }; // 結束共用色彩欄位建立
    makeColorField("上衣顏色", "#e96f58", (color) => playerCharacter.userData.appearance.shirt.color.set(color)); // 加入上衣顏色選擇
    makeColorField("頭髮顏色", "#45312c", (color) => playerCharacter.userData.appearance.hair.color.set(color)); // 加入頭髮顏色選擇
    const hatToggle = p.createCheckbox("戴帽子", true); // 建立帽子顯示切換
    hatToggle.class("toggle-option"); // 套用核取選項樣式
    hatToggle.attribute("aria-label", "是否戴帽子"); // 提供帽子選項的輔助標籤
    hatToggle.parent(characterPanel); // 將帽子選項放入角色設定卡
    hatToggle.changed(() => { playerCharacter.userData.appearance.hat.visible = hatToggle.checked(); broadcastPlayerAppearance(); }); // 即時切換帽子並同步外觀
    const backpackToggle = p.createCheckbox("背背包", true); // 建立背包顯示切換
    backpackToggle.class("toggle-option"); // 套用核取選項樣式
    backpackToggle.attribute("aria-label", "是否背背包"); // 提供背包選項的輔助標籤
    backpackToggle.parent(characterPanel); // 將背包選項放入角色設定卡
    backpackToggle.changed(() => { playerCharacter.userData.appearance.backpack.visible = backpackToggle.checked(); broadcastPlayerAppearance(); }); // 即時切換背包並同步外觀
    const petToggle = p.createCheckbox("帶著寵物", false); // 建立寵物同行切換
    petToggle.class("toggle-option"); // 套用核取選項樣式
    petToggle.attribute("aria-label", "是否帶著寵物"); // 提供寵物選項的輔助標籤
    petToggle.parent(characterPanel); // 將寵物選項放入角色設定卡
    petToggle.changed(() => { playerCharacter.userData.appearance.pet.visible = petToggle.checked(); broadcastPlayerAppearance(); }); // 即時切換寵物並同步外觀
    initializeMultiplayer(); // 在角色外觀控制項建立後連接老師的全班伺服器
    const panel = p.createDiv(""); // 建立右下角操作面板
    panel.class("control-card"); // 套用操作面板外觀
    panel.parent(layer); // 將操作面板放入 p5 介面容器
    const heading = p.createElement("h2", "場景導覽"); // 建立操作面板標題
    heading.class("control-heading"); // 套用操作面板標題樣式
    heading.parent(panel); // 將操作標題放入面板
    stampProgress = p.createP(""); // 建立左上角集章進度文字
    stampProgress.class("stamp-progress"); // 套用集章進度樣式
    stampProgress.parent(brand); // 將集章進度放入左上角標題卡
    stampProgressLabel = stampProgress; // 將進度文字保存給集章狀態更新函式
    updateStampProgress(); // 顯示五個集章點的初始答題狀態
    const resetButton = p.createButton("重設視角"); // 建立重設相機操作按鈕
    resetButton.class("control-button primary"); // 套用主要按鈕外觀
    resetButton.parent(panel); // 將重設按鈕放入面板
    resetButton.mousePressed(() => { // 設定點擊後重設相機與縮放
      camera.position.copy(originalCameraPosition); // 還原預設相機位置
      camera.zoom = 1; // 還原預設相機縮放比例
      camera.updateProjectionMatrix(); // 套用相機縮放重設
      controls.target.copy(originalTarget); // 還原預設旋轉中心
      autoPath = []; // 重設視角時停止目前的自動行走
      playerWalk.isMoving = false; // 重設玩家的步行動畫
      controls.update(); // 更新相機控制狀態
    }); // 結束重設相機按鈕事件
    rotateButton = p.createButton("開始自動旋轉"); // 建立相機自動旋轉按鈕
    rotateButton.class("control-button"); // 套用一般按鈕外觀
    rotateButton.parent(panel); // 將旋轉按鈕放入面板
    rotateButton.mousePressed(() => { // 設定自動旋轉切換行為
      controls.autoRotate = !controls.autoRotate; // 切換自動旋轉狀態
      rotateButton.html(controls.autoRotate ? "停止自動旋轉" : "開始自動旋轉"); // 更新按鈕文字反映目前狀態
    }); // 結束自動旋轉按鈕事件
    locationDescription = p.createDiv(""); // 建立畫面下方的地點說明面板
    locationDescription.class("location-card"); // 套用地點說明面板樣式
    locationDescription.parent(layer); // 將地點說明面板放入介面容器
    locationText = p.createDiv("走近橘色圓圈回答數學題，答對即可集章。"); // 建立可替換內容的地點說明元素
    locationText.parent(locationDescription); // 將地點說明內容放入面板
    completionMessage = p.createDiv(""); // 建立集章完成提示文字
    completionMessage.class("completion-message"); // 套用完成提示樣式
    completionMessage.parent(locationDescription); // 將完成提示放入地點說明面板
    quizPanel = p.createDiv(""); // 建立抵達集章點後顯示的答題面板
    quizPanel.class("quiz-card"); // 套用數學題目面板樣式
    quizPanel.attribute("role", "dialog"); // 標記面板為對話框
    quizPanel.attribute("aria-modal", "true"); // 告知輔助技術題目面板為目前互動焦點
    quizPanel.parent(layer); // 將答題面板放入介面容器
    quizTitle = p.createElement("h2", ""); // 建立題目地點標題
    quizTitle.class("quiz-title"); // 套用題目標題樣式
    quizTitle.parent(quizPanel); // 將題目標題放入答題面板
    quizPrompt = p.createP(""); // 建立數學題目文字
    quizPrompt.class("quiz-prompt"); // 套用題目文字樣式
    quizPrompt.parent(quizPanel); // 將題目放入答題面板
    const quizOptions = p.createDiv(""); // 建立四個答案選項的容器
    quizOptions.class("quiz-options"); // 套用選項排列樣式
    quizOptions.parent(quizPanel); // 將選項容器放入答題面板
    quizAnswerButtons = []; // 初始化四個答案按鈕
    for (let optionIndex = 0; optionIndex < 4; optionIndex += 1) { // 建立四個數學選擇題按鈕
      const answerButton = p.createButton(""); // 建立單一答案按鈕
      answerButton.class("quiz-option"); // 套用答案按鈕樣式
      answerButton.parent(quizOptions); // 將答案按鈕放入選項容器
      answerButton.mousePressed(() => submitStampAnswer(optionIndex)); // 點選後檢查答案
      quizAnswerButtons.push(answerButton); // 保存按鈕供不同題目重用
    } // 完成四個答案選項
    quizFeedback = p.createP(""); // 建立答題正誤訊息
    quizFeedback.class("quiz-feedback"); // 套用答題訊息樣式
    quizFeedback.parent(quizPanel); // 將答題訊息放入面板
    quizContinueButton = p.createButton("繼續探索"); // 建立答對後返回地圖的按鈕
    quizContinueButton.class("control-button primary quiz-continue"); // 套用繼續探索按鈕樣式
    quizContinueButton.parent(quizPanel); // 將繼續探索按鈕放入答題面板
    quizContinueButton.mousePressed(() => { // 設定答題完成後返回探索
      quizPanel.hide(); // 關閉數學題目面板
      quizFeedback.html(""); // 清空答題提示
      activeStampIndex = -1; // 清除目前作答的集章點
    }); // 結束繼續探索按鈕事件
    quizPanel.hide(); // 初始隱藏答題面板
    const tip = p.createDiv("方向鍵移動　·　走近圓圈挑戰數學題"); // 建立方向鍵與答題操作提示
    tip.class("tip-pill"); // 套用操作提示膠囊樣式
    tip.parent(layer); // 將提示放入 p5 介面容器
  }; // 結束 p5 初始化設定
  p.draw = () => { // 維持 p5 介面畫布透明
    updatePlayer(p, Math.min(p.deltaTime / 1000, 0.05)); // 以 p5 deltaTime 更新角色與 three.js 主場景
    p.clear(); // 清除上一影格畫布而不遮住 three.js 場景
    drawStampLabels(p); // 使用 p5 在集章圈上方繪製可點選膠囊標籤
  }; // 結束 p5 畫面更新
  p.keyPressed = () => { // 阻止方向鍵捲動頁面並保留角色操作
    if ([p.UP_ARROW, p.DOWN_ARROW, p.LEFT_ARROW, p.RIGHT_ARROW].includes(p.keyCode)) return false; // 將方向鍵保留給公仔移動控制
    return true; // 其他按鍵維持瀏覽器與 p5 預設行為
  }; // 結束方向鍵事件處理
  p.windowResized = () => { // 配合視窗尺寸更新 p5 介面畫布
    p.resizeCanvas(window.innerWidth, window.innerHeight); // 將 p5 HUD 畫布調整至視窗大小
    resizeScene(); // 同步更新 three.js 相機與場景畫布
  }; // 結束 p5 視窗尺寸更新
}); // 啟動 p5 介面實例
}).catch((error) => { // 捕捉 Three.js 載入或場景初始化失敗
  const loading = document.getElementById("scene-loading"); // 取得目前載入狀態提示
  if (loading) loading.remove(); // 移除不再適用的載入提示
  const panel = document.createElement("section"); // 建立可見的錯誤提示卡
  panel.className = "load-error"; // 套用錯誤提示卡樣式
  const heading = document.createElement("h1"); // 建立錯誤提示標題
  heading.textContent = "場景載入失敗"; // 設定繁體中文錯誤標題
  const message = document.createElement("p"); // 建立錯誤原因說明
  message.textContent = "請確認網路可連線至 Three.js CDN，並使用現代瀏覽器後重新整理。"; // 提示檢查網路與瀏覽器
  panel.append(heading, message); // 將標題與說明放入錯誤卡
  document.body.appendChild(panel); // 將錯誤卡顯示於畫面
  console.error("浮島場景初始化失敗：", error); // 將實際錯誤輸出至開發者主控台
}); // 結束載入錯誤處理
