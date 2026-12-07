import kaplay from "kaplay";
// import "kaplay/global"; // uncomment if you want to use without the k. prefix

const k = kaplay();
let score = 0;
let oldScore = Number(localStorage.getItem("scoreAntigo")) || 0;
let highestScore = oldScore; 



k.loadRoot("./"); // A good idea for Itch.io publishing later
k.loadSound("pop", "examples/sounds/not-yippee.mp3")
k.loadSound("jump", "examples/sounds/yippee.mp3")
k.loadSound("gameover", "examples/sounds/bo-womp.mp3")
const gif = document.getElementById("yippee-gif") 

scene("gameOver", () => {
   if (score > highestScore) {
    highestScore = score
    localStorage.setItem("scoreAntigo", `${score}`);
  }
  gif.style.display = "block";
  gif.style.left = "43%";
  gif.style.top = "35%";
  gif.style.zIndex = "9999";
  gif.style.position = "absolute";
  setBackground("#444444")
  add([
    text("gmae over", { font: "Arial" }),
    pos(center().x, center().y -260),
    scale(2),
    anchor("center"),
    color("#1F102A"),
  ]);
  const texto2 = add([
    pos(center().x, center().y - 200),
    anchor("center"),
    text("score: " + score),
    color("#1F102A"),
  ]);
  const texto3 = add([
    pos(center().x, center().y - 160),
    anchor("center"),
    text("highest score: " + highestScore),
    color("#1F102A"),
  ])
  const botao = add([
    area(),
    "button",
    rect(200, 50, { radius: 8 }),
    anchor("center"),
    pos(center().x, center().y + 160),
    color("#888888"),

    scale(1),
    outline(3, rgb(31, 16, 42)),
  ]);
  botao.onHover(() => {
    tween(
      botao.scale.x, 
      1.1, 
      0.1, 
      (val) => botao.scale = vec2(val));
  });
  botao.onHoverEnd(() => {
    tween(
      botao.scale.x, 
      1.0, 
      0.1, 
      (val) => botao.scale = vec2(val));
  });
  botao.onClick(() => {
       
    let animacaoAtual = tween(
      botao.scale.x,
      0.8,
      0.05,
      (val) => botao.scale = vec2(val),
    ) 

    wait(0.05, () => {
      botao.scale = vec2(1);
      go("gameArea");
    }) 
  })
    
  botao.add([
    text("try again", { textSize: 4, font: "Dejavu Sans" }),
    anchor("center"),
    color("#ffffff"),
  ])
});

// separaçao entre cenas p/ nao confundir

scene("gameArea", () => {
  gif.style.display = "none"
  score = 0
  setBackground("#F5F2EB")
  setGravity(2400)
  const texto = add([
    text("score: " + score),
    color("#1f102a"),
    pos(20, 20),
  ]);
   onUpdate(() => { 
      score += Math.floor(dt() + 1);
      texto.text = "score: " + score;
  });
  
  const texto4 = add([
    text("highest score: " + highestScore, { font: "Dejavu Sans"}),
    color("#1f102a"),
    pos(20, 60),
  ]);

  const player = add([
    area(),
    body({ stickToPlatform: false }),
    loadSprite("yippee", "public/sprites/sprite-run.png", {
      sliceX: 0,
      sliceY: 3,
      anims: {
        run: { from: 0, to: 2, speed: 12 + score / 25, loop: true },
        jump: { from: 1, to: 1, loop: false },
      },
    }),
    sprite("yippee", { frame: 1,
      flipX: false,
      flipY: false,
      anim: "run",
    }),
    anchor("center"),
    pos(center().x - 80, 400),
    scale(0.15),
    rotate(),
  ]);
  onKeyPress("w", () => {
    if (player.isGrounded()) {
      player.jump(800);
      play("jump", { speed: rand(0.75, 1.5) });
      player.play("jump"),
      tween(player.angle, 360, 0.6, (val) => player.angle = (val));
      wait(0.6, () => { player.angle = 0, player.play("run")});
    }
  });
  const floor = add([
    area(),
    rect(width(), height()),
    pos(0, 750),
    outline(5, rgb(31, 16, 42)),
    color("#F5F2EB"),
    body({ isStatic: true }),
  ]);

  function spawnObstacle() {
    add([
      "obstacle",
      area(),
      outline(4),
      rect(40, 80),
      color("#9AB266"),
      pos(width(), 670),
      move(LEFT, 600 + score / 10),
      offscreen({ destroy: true }),
      ]);
  }

  loop(3, () => {
   wait(rand(1, 3), () => {
      spawnObstacle();
    })
  })

  player.onCollide("obstacle", () => {
    console.log("player died");
    destroy(player);
    play("pop");
    addKaboom(player.pos);
    play("gameover");
    go("gameOver");
  
  });

  onLoad(() => {
    console.log("game loaded");
  });
});
onLoad(() => {
  go("gameArea")
})
