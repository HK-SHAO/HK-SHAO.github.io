type Reference = [title: string, source: string, url: string];

interface Section {
  id: string;
  title: string;
  paragraphs: { text: string; references: Reference[] }[];
}

export const paper: Section[] = [
  {
    id: "architecture",
    title: "一次编辑",
    paragraphs: [
      {
        text: "在天光水院的池边砌一道红色黏土墙。主线程把方块写进地形，墙就能挡住滚来的球。光照稍后更新。后台线程整理受影响的表面，GPU 通过 WebGPU 执行 WGSL 着色器，追踪光线并绘制画面。",
        references: [
          ["HTML Standard — Web workers", "WHATWG", "https://html.spec.whatwg.org/multipage/workers.html"],
          ["WebGPU", "W3C", "https://www.w3.org/TR/webgpu/"],
          ["WebGPU Shading Language", "W3C", "https://www.w3.org/TR/WGSL/"],
        ],
      },
      {
        text: "鼠标、触屏和手柄都通过一条瞄准射线选取方块。拆墙时，移除射线碰到的第一块砖。加厚墙时，在命中面的外侧放一块砖。",
        references: [
          [
            "Direct Manipulation: A Step Beyond Programming Languages",
            "Shneiderman · Computer 1983",
            "https://doi.org/10.1109/mc.1983.1654471",
          ],
          ["Pointer Events", "W3C", "https://www.w3.org/TR/pointerevents3/"],
          ["Pointer Lock 2.0", "W3C", "https://www.w3.org/TR/pointerlock-2/"],
          ["Gamepad", "W3C", "https://www.w3.org/TR/gamepad/"],
        ],
      },
      {
        text: "在创造模式下，长按铺下的砖可以一笔撤销。每格只记录改动前后的方块，两者相同就略过这一格。撤销前先核对整笔记录，若有一格与记录不符，就保留现状。",
        references: [
          [
            "Undo/Redo Operations in Complex Environments",
            "Jakubec et al. · Procedia Computer Science 2014",
            "https://doi.org/10.1016/j.procs.2014.05.461",
          ],
        ],
      },
    ],
  },
  {
    id: "world",
    title: "两种几何表示",
    paragraphs: [
      {
        text: "地形有 128 × 16 × 16 格，每格用一个字节标识方块，共 32 KiB。GPU 端每格用 32 位，空出的 24 位分给六个方向，记录连片空气或水的边界。射线能一步跳到边界，只有遇到楼梯等形状才需要细查格内的交点。",
        references: [
          [
            "A Fast Voxel Traversal Algorithm for Ray Tracing",
            "Amanatides & Woo · Eurographics 1987",
            "https://diglib.eg.org/items/60c72224-00f3-416d-9952-ee41e8c408da",
          ],
          [
            "Empty space skipping and occlusion clipping for texture-based volume rendering",
            "Li et al. · IEEE Visualization 2003",
            "https://doi.org/10.1109/visual.2003.1250388",
          ],
          [
            "Understanding the efficiency of ray traversal on GPUs",
            "Aila & Laine · High Performance Graphics 2009",
            "https://doi.org/10.1145/1572769.1572792",
          ],
        ],
      },
      {
        text: "球、橡皮鸭等物体可以偏离网格、自由旋转。它们的三角形按空间位置分组，每组外面套一个包围盒。射线错过外层盒子，就能跳过里面的所有三角形。盒子边界的舍入误差必须留有余量，否则掠过轮廓的射线可能漏掉物体。",
        references: [
          [
            "A Survey on Bounding Volume Hierarchies for Ray Tracing",
            "Meister et al. · Computer Graphics Forum 2021",
            "https://doi.org/10.1111/cgf.142662",
          ],
          [
            "An Efficient and Robust Ray-Box Intersection Algorithm",
            "Williams et al. · Journal of Graphics Tools 2005",
            "https://doi.org/10.1080/2151237x.2005.10129188",
          ],
          [
            "Fast, Minimum Storage Ray-Triangle Intersection",
            "Möller & Trumbore · Journal of Graphics Tools 1997",
            "https://doi.org/10.1080/10867651.1997.10487468",
          ],
          ["Robust BVH Ray Traversal", "Ize · JCGT 2013", "https://jcgt.org/published/0002/02/02/paper.pdf"],
        ],
      },
      {
        text: "物体在屏幕上越小，所需的三角形越少。切换精度时，细网格的顶点逐渐移到粗网格上对应的点。这样，球沿池岸滚远时，轮廓会连续变化。",
        references: [
          ["Progressive meshes", "Hoppe · SIGGRAPH 1996", "https://doi.org/10.1145/237170.237216"],
          [
            "View-dependent refinement of progressive meshes",
            "Hoppe · SIGGRAPH 1997",
            "https://doi.org/10.1145/258734.258843",
          ],
          [
            "Adaptive display algorithm for interactive frame rates during visualization of complex virtual environments",
            "Funkhouser & Séquin · SIGGRAPH 1993",
            "https://doi.org/10.1145/166117.166149",
          ],
        ],
      },
    ],
  },
  {
    id: "lighting",
    title: "光怎样绕过墙角",
    paragraphs: [
      {
        text: "红墙挡住阳光，在地上投下阴影。墙面又把一部分光反射到邻近的白砖上，让背光处也泛红。白砖能接到多少光，取决于两块表面的距离、朝向和中间的遮挡。",
        references: [
          ["The rendering equation", "Kajiya · SIGGRAPH 1986", "https://doi.org/10.1145/15886.15902"],
          [
            "Modeling the interaction of light between diffuse surfaces",
            "Goral et al. · SIGGRAPH 1984",
            "https://doi.org/10.1145/800031.808601",
          ],
          [
            "The hemi-cube: A radiosity solution for complex environments",
            "Cohen & Greenberg · SIGGRAPH 1985",
            "https://doi.org/10.1145/325165.325171",
          ],
        ],
      },
      {
        text: "VOXPOOL 从方块表面发射采样射线，用 Halton 序列分散起点和方向。接近法线的方向采得更密。射线落到另一块表面上，就给两者之间的传光权重添一份贡献。每迭代一轮，光便能再反射一次。",
        references: [
          [
            "On the efficiency of certain quasi-random sequences of points in evaluating multi-dimensional integrals",
            "Halton · Numerische Mathematik 1960",
            "https://doi.org/10.1007/bf01386213",
          ],
          [
            "A progressive refinement approach to fast radiosity image generation",
            "Cohen et al. · SIGGRAPH 1988",
            "https://doi.org/10.1145/378456.378487",
          ],
          [
            "A rapid hierarchical radiosity algorithm",
            "Hanrahan et al. · SIGGRAPH 1991",
            "https://doi.org/10.1145/122718.122740",
          ],
        ],
      },
      {
        text: "一条光路的两端都可能离新墙很远。为找出被墙截断的光路，系统为每个空间分区记录穿过它的射线来自哪些表面。砌墙后，只需重新追踪这些表面的可见性，再沿连接传播亮度变化。只调灯的亮度时，连接可以复用。",
        references: [
          [
            "Incremental radiosity: an extension of progressive radiosity to an interactive image synthesis system",
            "Chen · SIGGRAPH 1990",
            "https://doi.org/10.1145/97880.97894",
          ],
          [
            "Precomputed radiance transfer for real-time rendering in dynamic, low-frequency lighting environments",
            "Sloan et al. · ACM Transactions on Graphics 2002",
            "https://doi.org/10.1145/566654.566612",
          ],
        ],
      },
    ],
  },
  {
    id: "photometry",
    title: "灯具的配光",
    paragraphs: [
      {
        text: "手电筒的光斑取自一盏 LED 射灯的实测配光。曲线给出各个方向的光强，距离决定照度。在光束中心，保持墙面朝向不变，离开近场后把距离加倍，墙面上的直射照度就降到四分之一。",
        references: [
          [
            "LED Display Track Light DT106 · LL20433-R01-S1",
            "LightLab International · IES LM-63",
            "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/ies/1a936937a49c63374e6d4fbed9252b29.ies",
          ],
        ],
      },
      {
        text: "同一块荧光石，平贴在墙上时光束宽，嵌进天花板时光束窄。朝下的发光面四周若有四块不透光的邻居，就用嵌灯配光，三块则将两种配光各取一半。两条曲线按总光通量归一化，安装方式只改变光投向哪里。",
        references: [
          [
            "22-FPL1 LED 4000L · Photometry Data",
            "Elite Lighting · p. 2",
            "https://cdn.gescan.com/PIM_Docs/Docs/STEP_ASSETS_PDF/13456137.pdf#page=2",
          ],
          [
            "NEBULA 2×2 4000 K CRI-90",
            "Clair Electronics · IES LM-63",
            "https://cdn.sanity.io/files/zo3u8ikx/production/3c6f0476ce13464963ca6bd1739f988639ef1f2d.ies",
          ],
          [
            "The irradiance Jacobian for partially occluded polyhedral sources",
            "Arvo · SIGGRAPH 1994",
            "https://doi.org/10.1145/192161.192250",
          ],
        ],
      },
    ],
  },
  {
    id: "materials",
    title: "瓷砖与金属",
    paragraphs: [
      {
        text: "绕着一块白瓷砖移动时，砖面的底色大致不变，灯的高光却随之滑动。前者来自漫反射，后者来自镜面反射。金属几乎没有漫反射，它的颜色主要显现在反射光里。",
        references: [
          [
            "A Reflectance Model for Computer Graphics",
            "Cook & Torrance · ACM Transactions on Graphics 1982",
            "https://doi.org/10.1145/357290.357293",
          ],
          [
            "Generalization of Lambert's reflectance model",
            "Oren & Nayar · SIGGRAPH 1994",
            "https://doi.org/10.1145/192161.192213",
          ],
          [
            "An Inexpensive BRDF Model for Physically‐based Rendering",
            "Schlick · Computer Graphics Forum 1994",
            "https://doi.org/10.1111/1467-8659.1330233",
          ],
        ],
      },
      {
        text: "粗糙度描述微小表面朝向的分散程度。GGX 分布决定哪些微表面能把灯光反射到眼睛里，Smith 项估计其中有多少被相邻微表面遮住。表面越粗糙，高光铺得越开。",
        references: [
          [
            "Microfacet Models for Refraction through Rough Surfaces",
            "Walter et al. · Eurographics Symposium on Rendering 2007",
            "https://diglib.eg.org/items/590e957c-92d6-4d8f-9c4c-c23ec106ecda",
          ],
          [
            "Understanding the Masking-Shadowing Function in Microfacet-Based BRDFs",
            "Heitz · JCGT 2014",
            "https://jcgt.org/published/0003/02/03/paper.pdf",
          ],
        ],
      },
      {
        text: "远处的一条砖缝可能比一个像素还窄。渲染器沿光路跟踪一个逐渐张开的锥体，用它落在砖面上的范围过滤纹理。这样也能估计倒影里一条砖缝该有多清晰。",
        references: [
          ["Pyramidal parametrics", "Williams · SIGGRAPH 1983", "https://doi.org/10.1145/800059.801126"],
          [
            "Texture Level of Detail Strategies for Real-Time Ray Tracing",
            "Akenine-Möller et al. · Ray Tracing Gems 2019",
            "https://research.nvidia.com/publication/2019-03_texture-level-detail-strategies-real-time-ray-tracing",
          ],
        ],
      },
    ],
  },
  {
    id: "sky",
    title: "太阳与云",
    paragraphs: [
      {
        text: "天窗投下的光斑随世界的日期、时刻和经纬度移动。天文计算给出太阳相对地平线的高度角和方位角。开启同步后，时刻跟随设备。若未获定位权限，则用所在时区的中央经线估算经度。",
        references: [
          ["Astronomy Engine", "Don Cross", "https://github.com/cosinekitty/astronomy"],
          [
            "Computing Altitude and Azimuth from Greenwich Apparent Sidereal Time",
            "U.S. Naval Observatory",
            "https://aa.usno.navy.mil/faq/alt_az",
          ],
          ["Geolocation", "W3C", "https://www.w3.org/TR/geolocation/"],
        ],
      },
      {
        text: "太阳贴近地平线时，光要穿过更长的大气路径，短波光更容易散射出去，直射光因而偏暖。即使窗框挡住太阳，窗外可见的天空仍会照亮室内。",
        references: [
          ["FastAtmosphere", "Westin · Shadertoy 2024", "https://www.shadertoy.com/view/lcfSRl"],
          [
            "Display of the earth taking into account atmospheric scattering",
            "Nishita et al. · SIGGRAPH 1993",
            "https://doi.org/10.1145/166117.166140",
          ],
          [
            "Precomputed Atmospheric Scattering",
            "Bruneton & Neyret · Computer Graphics Forum 2008",
            "https://doi.org/10.1111/j.1467-8659.2008.01245.x",
          ],
          [
            "A Scalable and Production Ready Sky and Atmosphere Rendering Technique",
            "Hillaire · Computer Graphics Forum 2020",
            "https://doi.org/10.1111/cgf.14050",
          ],
        ],
      },
      {
        text: "云的轮廓由不同尺度的噪声叠加而成。渲染器沿视线累积各段云层对画面的贡献，只在贡献最大的位置附近估算日照。各段距离的加权平均值则用来跟踪云在下一帧的位置。",
        references: [
          ["Improving noise", "Perlin · SIGGRAPH 2002", "https://doi.org/10.1145/566570.566636"],
          [
            "A Survey of Procedural Noise Functions",
            "Lagae et al. · Computer Graphics Forum 2010",
            "https://doi.org/10.1111/j.1467-8659.2010.01827.x",
          ],
          [
            "Display of clouds taking into account multiple anisotropic scattering and sky light",
            "Nishita et al. · SIGGRAPH 1996",
            "https://doi.org/10.1145/237170.237277",
          ],
        ],
      },
    ],
  },
  {
    id: "caustics",
    title: "水面与焦散",
    paragraphs: [
      {
        text: "水面的高度由缓慢的起伏、入水涟漪和运动物体的尾波共同决定。波高改变交点，坡度改变反射和折射方向。这种高度场能表现泳池里的波纹，但同一水平位置只能有一个水面高度，无法表示翻卷的浪头。",
        references: [
          ["A simple model of ocean waves", "Fournier & Reeves · SIGGRAPH 1986", "https://doi.org/10.1145/15886.15894"],
          [
            "A Survey of Ocean Simulation and Rendering Techniques in Computer Graphics",
            "Darles et al. · Computer Graphics Forum 2011",
            "https://doi.org/10.1111/j.1467-8659.2010.01828.x",
          ],
          [
            "Rendering Natural Waters",
            "Premože & Ashikhmin · Computer Graphics Forum 2001",
            "https://doi.org/10.1111/1467-8659.00548",
          ],
        ],
      },
      {
        text: "从池边向下看，越接近垂直方向，池底越清楚。取水的折射率为 1.333，正入射时水面只反射约 2% 的光。潜到水下，视线与水面法线的夹角超过约 48.6°，水面就会发生全反射。",
        references: [
          [
            "An improved illumination model for shaded display",
            "Whitted · Communications of the ACM 1980",
            "https://doi.org/10.1145/358876.358882",
          ],
          [
            "Dielectric BSDF",
            "Pharr et al. · Physically Based Rendering, 4th ed. 2023",
            "https://www.pbr-book.org/4ed/Reflection_Models/Dielectric_BSDF",
          ],
        ],
      },
      {
        text: "池底的亮纹叫焦散。弯曲的水面会把相邻的光线折向同一小片池底。VOXPOOL 从水面沿折射方向找池底，也沿反射方向找墙壁和顶棚，把能量记在接收光线的表面上。固定水面和光源后，转动镜头也不会改变亮纹在墙上的位置。",
        references: [
          [
            "Global Illumination using Photon Maps",
            "Jensen · Rendering Techniques 1996",
            "https://doi.org/10.1007/978-3-7091-7484-5_3",
          ],
          [
            "Interactive image-space techniques for approximating caustics",
            "Wyman & Davis · I3D 2006",
            "https://doi.org/10.1145/1111411.1111439",
          ],
          [
            "Adaptive Caustic Maps Using Deferred Shading",
            "Wyman & Nichols · Computer Graphics Forum 2009",
            "https://doi.org/10.1111/j.1467-8659.2009.01370.x",
          ],
          [
            "Large-scale ray traced water caustics in real-time using cascaded caustic maps",
            "Kougianos & Moustakas · Computers & Graphics 2021",
            "https://doi.org/10.1016/j.cag.2021.06.008",
          ],
        ],
      },
      {
        text: "每束光在接收面上覆盖多大，取决于水面的局部曲率、传播距离和太阳的视角大小。把能量分摊到这个范围里，能避免一束光全落在一个点上，形成跳动的白点。",
        references: [
          ["Surface splatting", "Zwicker et al. · SIGGRAPH 2001", "https://doi.org/10.1145/383259.383300"],
          [
            "EWA splatting",
            "Zwicker et al. · IEEE Transactions on Visualization and Computer Graphics 2002",
            "https://doi.org/10.1109/tvcg.2002.1021576",
          ],
        ],
      },
    ],
  },
  {
    id: "rendering",
    title: "哪些画面可以复用",
    paragraphs: [
      {
        text: "画面静止时，每帧把采样点挪动一点，合并多帧就能补出更细的边缘。转动镜头后，渲染器根据当前交点和上一帧的相机位置，反查同一处表面原先落在哪个像素。滚动的球还要算上自身的位移和旋转。",
        references: [
          [
            "Reconstruction filters in computer-graphics",
            "Mitchell & Netravali · SIGGRAPH 1988",
            "https://doi.org/10.1145/378456.378514",
          ],
          [
            "Amortized supersampling",
            "Yang et al. · ACM Transactions on Graphics 2009",
            "https://doi.org/10.1145/1618452.1618481",
          ],
          [
            "The real-time reprojection cache",
            "Nehab et al. · SIGGRAPH Sketches 2006",
            "https://doi.org/10.1145/1179849.1180080",
          ],
        ],
      },
      {
        text: "拆掉红墙，原来被挡住的池底第一次露出来。如果沿用上一帧的颜色，池底就会残留一道红影。合成前要核对深度和物体标识，排除不属于同一表面的样本。手电筒扫过静止墙面时，几何没变，光斑边缘也要减少旧颜色的权重。",
        references: [
          [
            "Temporal Coherence Methods in Real‐Time Rendering",
            "Scherzer et al. · Computer Graphics Forum 2012",
            "https://doi.org/10.1111/j.1467-8659.2012.03075.x",
          ],
          [
            "A Survey of Temporal Antialiasing Techniques",
            "Yang et al. · Computer Graphics Forum 2020",
            "https://doi.org/10.1111/cgf.14018",
          ],
          [
            "Spatiotemporal variance-guided filtering: Real-time reconstruction for path-traced global illumination",
            "Schied et al. · High Performance Graphics 2017",
            "https://doi.org/10.1145/3105762.3105770",
          ],
        ],
      },
    ],
  },
  {
    id: "display",
    title: "从场景到屏幕",
    paragraphs: [
      {
        text: "从暗室走到天窗下，画面需要一段时间才适应新的亮度。自动曝光平滑地跟随测光结果。打开手电筒后，测光逐渐偏向画面中央，避免四周的黑暗把光斑推到过曝。",
        references: [
          [
            "A model of visual adaptation for realistic image synthesis",
            "Ferwerda et al. · SIGGRAPH 1996",
            "https://doi.org/10.1145/237170.237262",
          ],
          [
            "Photographic tone reproduction for digital images",
            "Reinhard et al. · SIGGRAPH 2002",
            "https://doi.org/10.1145/566570.566575",
          ],
          [
            "A visibility matching tone reproduction operator for high dynamic range scenes",
            "Ward Larson et al. · IEEE Transactions on Visualization and Computer Graphics 1997",
            "https://doi.org/10.1109/2945.646233",
          ],
        ],
      },
      {
        text: "色调映射把场景亮度压进屏幕能显示的范围。曲线的输入取 70% 的亮度和 30% 的最亮颜色通道。这样，即使一盏纯蓝灯的亮度不高，蓝色通道接近上限时也会提前压缩，保留灯罩上的层次。",
        references: [
          [
            "Evaluation of Tone Mapping Operators for HDR‐Video",
            "Eilertsen et al. · Computer Graphics Forum 2013",
            "https://doi.org/10.1111/cgf.12235",
          ],
          [
            "Driving Toward Reality: Physically Based Tone Mapping and Perceptual Fidelity in Gran Turismo 7",
            "Yasutomi et al. · SIGGRAPH Courses 2025",
            "https://blog.selfshadow.com/publications/s2025-shading-course/pdi/s2025_pbs_pdi_slides_v1.1.pdf",
          ],
        ],
      },
      {
        text: "HDR 拓展亮度范围，Display P3 拓展色域。VOXPOOL 分别检测这两项能力。即使屏幕不支持 HDR，仍可能用 P3 显示比 sRGB 更鲜艳的红色。",
        references: [
          [
            "Recommendation BT.709 · HDTV production and programme exchange",
            "ITU-R",
            "https://www.itu.int/rec/R-REC-BT.709/en",
          ],
          [
            "Recommendation BT.2100 · High dynamic range television",
            "ITU-R",
            "https://www.itu.int/rec/R-REC-BT.2100/en",
          ],
          ["CSS Color Module Level 4", "W3C", "https://www.w3.org/TR/css-color-4/"],
          ["CSS Color HDR Module Level 1", "W3C", "https://www.w3.org/TR/css-color-hdr-1/"],
        ],
      },
      {
        text: "工具栏的透明边缘从当前画面取色，沿弧形边缘偏移采样位置，模拟玻璃折射。磨砂区域还需要模糊背景。把模糊计算限制在控件覆盖的局部，能省去处理整幅画面的开销。",
        references: [
          ["liquid-glass", "Bilal Abdullah Gürşen", "https://github.com/bilalgursen/liquid-glass"],
          ["Compositing digital images", "Porter & Duff · SIGGRAPH 1984", "https://doi.org/10.1145/800031.808606"],
        ],
      },
    ],
  },
  {
    id: "interaction",
    title: "碰撞与浮力",
    paragraphs: [
      {
        text: "物体每隔 1/120 秒更新一次。屏幕每秒刷新 60 次时，两帧之间通常推进两步。显示时在前后两个姿态之间插值，瞄准和绘制使用同一姿态，避免点中的是球刚刚离开的位置。",
        references: [
          ["Fix Your Timestep!", "Fiedler · 2004", "https://gafferongames.com/post/fix_your_timestep/"],
          [
            "Analytical methods for dynamic simulation of non-penetrating rigid bodies",
            "Baraff · SIGGRAPH 1989",
            "https://doi.org/10.1145/74334.74356",
          ],
          [
            "Impulse-based simulation of rigid bodies",
            "Mirtich & Canny · I3D 1995",
            "https://doi.org/10.1145/199404.199436",
          ],
        ],
      },
      {
        text: "让足球斜着撞墙。沿墙面法线的冲量改变反弹速度，切向摩擦改变滑动速度，还会让球旋转。多个物体挤在墙角时，一次碰撞会牵动相邻物体，求解器要反复修正各接触点的冲量。",
        references: [
          [
            "Fast contact force computation for nonpenetrating rigid bodies",
            "Baraff · SIGGRAPH 1994",
            "https://doi.org/10.1145/192161.192168",
          ],
          [
            "Fast and Simple Physics using Sequential Impulses",
            "Catto · GDC 2006",
            "https://box2d.org/files/ErinCatto_SequentialImpulses_GDC2006.pdf",
          ],
          [
            "A time‐stepping method for stiff multibody dynamics with contact and friction",
            "Anitescu & Potra · International Journal for Numerical Methods in Engineering 2002",
            "https://doi.org/10.1002/nme.512",
          ],
          [
            "Nonconvex rigid bodies with stacking",
            "Guendelman et al. · ACM Transactions on Graphics 2003",
            "https://doi.org/10.1145/882262.882358",
          ],
        ],
      },
      {
        text: "落水后，浮力取决于排开的水量。球浸入水中的部分是球冠，可以直接求体积。黄鸭的形状不规则，要在多个位置估算浸没量。两侧浸入的深度不同，浮力差就会让它摇摆。",
        references: [
          [
            "Realistic Buoyancy Model for Real‐Time Applications",
            "Bajo et al. · Computer Graphics Forum 2020",
            "https://doi.org/10.1111/cgf.14013",
          ],
        ],
      },
    ],
  },
  {
    id: "audio",
    title: "从接触到回声",
    paragraphs: [
      {
        text: "足球第一次撞墙时，接触点给出声源位置，碰撞强度控制响度。不同物体的撞击声由衰减的振动和短促的噪声合成。把这些声音预先生成，接触发生时就能立即播放。",
        references: [
          [
            "Synthesizing sounds from rigid-body simulations",
            "O'Brien et al. · Symposium on Computer Animation 2002",
            "https://doi.org/10.1145/545261.545290",
          ],
          [
            "FoleyAutomatic: Physically-based sound effects for interactive simulation and animation",
            "van den Doel et al. · SIGGRAPH 2001",
            "https://doi.org/10.1145/383259.383322",
          ],
          [
            "Sound synthesis for impact sounds in video games",
            "Lloyd et al. · I3D 2011",
            "https://doi.org/10.1145/1944745.1944755",
          ],
        ],
      },
      {
        text: "撞墙只需响一次。球沿墙滚动或滑动时，系统根据接触方式和速度连续播放相应的摩擦声，避免每个物理步都触发一次撞击。",
        references: [
          [
            "Synthesizing contact sounds between textured models",
            "Ren et al. · IEEE Virtual Reality 2010",
            "https://doi.org/10.1109/vr.2010.5444799",
          ],
          [
            "Interactive Simulation of rigid body interaction with friction-induced sound generation",
            "Avanzini et al. · IEEE Transactions on Speech and Audio Processing 2005",
            "https://doi.org/10.1109/tsa.2005.852984",
          ],
        ],
      },
      {
        text: "砌墙后，听者周围的探测射线会更早碰到障碍。系统据此估算房间大小、围合程度和表面吸声。早期反射之后，用长短两组脉冲响应混合出混响尾音。潜入水下时，高频受到额外衰减。",
        references: [
          [
            "Image method for efficiently simulating small-room acoustics",
            "Allen & Berkley · Journal of the Acoustical Society of America 1979",
            "https://doi.org/10.1121/1.382599",
          ],
          [
            "About This Reverberation Business",
            "Moorer · Computer Music Journal 1979",
            "https://doi.org/10.2307/3680280",
          ],
        ],
      },
      {
        text: "音乐盒的画面和声音使用两只时钟。浏览器提交音频后，扬声器还要过一段时间才会播放。首页演示根据音频输出时间戳推算屏幕刷新时人耳听到的进度，让机芯动作对准声音。",
        references: [
          ["Web Audio API", "W3C", "https://www.w3.org/TR/webaudio-1.0/"],
          ["High Resolution Time", "W3C", "https://www.w3.org/TR/hr-time-3/"],
        ],
      },
    ],
  },
  {
    id: "storage",
    title: "存档与交换",
    paragraphs: [
      {
        text: "网页版的世界保存在当前浏览器的 IndexedDB 中。若两个标签页同时编辑同一个世界，后保存的标签页会发现存档版本已变，便将自己的修改另存为副本。",
        references: [
          ["Indexed Database API 3.0", "W3C", "https://www.w3.org/TR/IndexedDB-3/"],
          [
            "On optimistic methods for concurrency control",
            "Kung & Robinson · ACM Transactions on Database Systems 1981",
            "https://doi.org/10.1145/319566.319567",
          ],
          ["Storage Standard", "WHATWG", "https://storage.spec.whatwg.org/"],
        ],
      },
      {
        text: "换设备前可导出 .vpool 文件。文件用 DEFLATE 压缩，记录地形、物体和场景设置，导入时检查版本、长度和校验值。创造或生存模式在导入时重新选择。撤销历史只在本次编辑期间有效。",
        references: [
          ["File API", "W3C", "https://www.w3.org/TR/FileAPI/"],
          ["Compression Standard", "WHATWG", "https://compression.spec.whatwg.org/"],
          [
            "DEFLATE Compressed Data Format Specification version 1.3",
            "Deutsch · RFC 1951, 1996",
            "https://www.rfc-editor.org/info/rfc1951/",
          ],
        ],
      },
    ],
  },
  {
    id: "benchmark",
    title: "性能怎么测",
    paragraphs: [
      {
        text: "基准测试在泳池、日隙和后室沿固定路线渲染，以完成一帧的耗时计分。每秒 60 帧对应 2,000 分，总分取三项的几何平均。推荐画质还要看最慢一秒显示了多少帧，以及第 95 百分位的帧间隔，防止平均值掩盖卡顿。",
        references: [
          [
            "How not to lie with statistics: the correct way to summarize benchmark results",
            "Fleming & Wallace · Communications of the ACM 1986",
            "https://doi.org/10.1145/5666.5673",
          ],
          [
            "Statistically rigorous Java performance evaluation",
            "Georges et al. · OOPSLA 2007",
            "https://doi.org/10.1145/1297027.1297033",
          ],
        ],
      },
    ],
  },
  {
    id: "validation",
    title: "怎样验证改动",
    paragraphs: [
      {
        text: "同一份 WGSL 在不同设备上会经过不同的编译器。发布前用 Naga 转换着色器，按 Vulkan 的目标环境验证 SPIR-V，用 DXC 编译 Direct3D 所需的 HLSL，再在浏览器里检查实际画面。",
        references: [
          ["Naga · Shader translation infrastructure", "gfx-rs", "https://github.com/gfx-rs/wgpu/tree/trunk/naga"],
          ["SPIRV-Tools", "Khronos Group", "https://github.com/KhronosGroup/SPIRV-Tools"],
          [
            "Standalone SPIR-V Validation",
            "Khronos Group · Vulkan Specification",
            "https://docs.vulkan.org/refpages/latest/refpages/source/StandaloneSpirv.html",
          ],
          ["DirectX Shader Compiler", "Microsoft", "https://github.com/microsoft/DirectXShaderCompiler"],
        ],
      },
      {
        text: "比较两个版本时，先让同一版本重复渲染，测出它自身的波动。再固定场景、时间和镜头路径，用 FLIP 定位单帧色差，用 ColorVideoVDP 评估运动中的差异。最后回看拆墙的几帧，检查新露出的池底有没有残影，间接光稳定后白砖上还有没有旧墙的红色。",
        references: [
          [
            "FLIP: A Difference Evaluator for Alternating Images",
            "Andersson et al. · High Performance Graphics 2020",
            "https://research.nvidia.com/index.php/publication/flip",
          ],
          [
            "Visualizing Errors in Rendered High Dynamic Range Images",
            "Andersson et al. · Eurographics 2021",
            "https://research.nvidia.com/labs/rtr/publication/andersson2021visualizinga/",
          ],
          [
            "ColorVideoVDP: A visual difference predictor for image, video and display distortions",
            "Mantiuk et al. · ACM Transactions on Graphics 2024",
            "https://doi.org/10.1145/3658144",
          ],
        ],
      },
    ],
  },
];
