const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const musicInfo = document.getElementById('music-info');
const trackNameDisplay = document.getElementById('track-name');

let flowers = [];
let particles = [];
let butterflies = [];
let quoteBubbles = [];
let flowerCount = 0; 
const songsChangeEvery = 20; 

let time = 0;
let isMusicStarted = false;

// --- SES SİSTEMİ ---
let currentTrackIndex = 0;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let currentAudio = new Audio();

const playlist = [
    { title: "Dilerim Ki", src: "music/Dolu Kadehi Ters Tut - Dilerim Ki (Official Audio).mp3" }, 
    { title: "Gökyüzüm", src: "music/PERA - Gökyüzüm.mp3" },
    { title: "Kumralım ", src: "music/Kumralım.mp3" }
];

function playNextTrack() {
    const track = playlist[currentTrackIndex];
    currentAudio.src = track.src;
    currentAudio.play().then(() => {
        if (trackNameDisplay) trackNameDisplay.innerText = "Şu an çalıyor: " + track.title;
        if (musicInfo) musicInfo.style.opacity = "1";
    }).catch(e => console.log("Müzik dosyası hatası:", e));

    currentAudio.onended = () => playNextTrack();
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;

    for(let i=0; i<30; i++) {
        particles.push(new Particle(Math.random() * canvas.width, Math.random() * canvas.height, "white"));
    }
}

function playChime() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = 'sine';
    const frequencies = [261.63, 329.63, 392.00, 523.25, 659.25]; 
    const freq = frequencies[Math.floor(Math.random() * frequencies.length)];
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.03, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.5);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 1.5);
}

// --- GÖRSEL ÖĞELER ---
const quotes = ["Seni seviyorum ❤️", "Güzel Gözlüm", "İyi ki varsın Hayatım🌸", "Pofuduk Yanaklım",
    "Sevgilim","Güzeller Güzelim","Toprak Gözlüm","Her Şeyim","Bebeğim","Sevdiğim","Minik Kelebeğim"
];

class Flower {
    constructor() {
        this.x = 50 + Math.random() * (canvas.width - 100);
        
        this.totalHeight = (canvas.height * 0.45) + Math.random() * (canvas.height * 0.35);
        this.currentHeight = 0;
        this.bloom = 0;
        this.type = Math.floor(Math.random() * 4);
        this.quoteCreated = false;
        this.angleOffset = Math.random() * Math.PI * 2;
        this.stemAngle = (Math.random() - 0.5) * 0.12;
        
      
        this.petalCount = 5 + Math.floor(Math.random() * 5); 
        this.randomSeed = Math.random() * 10;
        this.wobble = 0.5 + Math.random() * 1.5;

        
        const hueBase = [350, 270, 30, 60][this.type]; 
        this.mainColor = `hsl(${hueBase + (Math.random()*20 - 10)}, 70%, 60%)`;
        this.lightColor = `hsl(${hueBase + (Math.random()*20 - 10)}, 80%, 80%)`;
        this.darkColor = `hsl(${hueBase + (Math.random()*20 - 10)}, 60%, 40%)`;

        this.leafData = [];
        const leafCount = 3 + Math.floor(Math.random() * 3);
        for(let i=0; i < leafCount; i++) {
            this.leafData.push({
                percent: 0.2 + (i / leafCount) * 0.5,
                side: i % 2 === 0,
                size: 18 + Math.random() * 12,
                angle: 0.3 + Math.random() * 0.6
            });
        }
    }

    draw() {
        if (this.currentHeight < this.totalHeight) {
            this.currentHeight += 12;
        } else if (this.bloom < 1) {
            this.bloom += 0.05;
            if(this.bloom >= 1) {
                flowerCount++;
                if(flowerCount % songsChangeEvery === 0) playNextTrack();
            }
        }

        let wind = Math.sin(time + this.angleOffset) * 0.02;
        const headX = this.x + Math.sin(this.stemAngle + wind) * this.currentHeight;
        const headY = canvas.height - this.currentHeight;

        if (this.bloom >= 1 && !this.quoteCreated) {
            quoteBubbles.push(new QuoteBubble(headX, headY - 20));
            this.quoteCreated = true;
        }
        
        this.drawFullStem(this.stemAngle + wind, headX, headY);
    }

    drawFullStem(stemAngle, headX, headY) {
        ctx.save();
        ctx.shadowBlur = 4;
        ctx.shadowColor = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.strokeStyle = '#2d6a4f';
        ctx.lineWidth = 5;
        ctx.moveTo(this.x, canvas.height);
        ctx.quadraticCurveTo(this.x + 10, canvas.height - this.currentHeight / 2, headX, headY);
        ctx.stroke();
        ctx.restore();

        this.leafData.forEach(leaf => {
            if (this.currentHeight > this.totalHeight * leaf.percent) {
                const lx = this.x + (headX - this.x) * leaf.percent;
                const ly = canvas.height - (this.currentHeight * leaf.percent);
                this.drawOrganicLeaf(lx, ly, leaf.side, leaf.size, leaf.angle);
            }
        });

        if (this.bloom > 0) this.drawDetailedHead(headX, headY, this.bloom);
    }

    drawOrganicLeaf(x, y, isRight, size, angle) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(isRight ? angle : -angle);
        const grad = ctx.createLinearGradient(0, 0, size * 2, 0);
        grad.addColorStop(0, '#40916c');
        grad.addColorStop(1, '#1b4332');
        ctx.fillStyle = 'rgba(10, 20, 30, 0.15)'; 
ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(size, -size, size * 2, 0);
        ctx.quadraticCurveTo(size, size, 0, 0);
        ctx.fill();
        ctx.restore();
    }

    drawDetailedHead(x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        const s = 100 * scale; 
        if (this.type === 0) this.drawRose(s);
        else if (this.type === 1) this.drawLily(s);
        else if (this.type === 2) this.drawStar(s);
        else this.drawJasmine(s);
        ctx.restore();
    }

    drawRose(s) {
        for (let i = 4; i > 0; i--) {
            ctx.save();
            ctx.fillStyle = i % 2 === 0 ? this.mainColor : this.lightColor;
            const r = (s / 4) * i;
            for (let a = 0; a < this.petalCount; a++) {
                ctx.rotate((Math.PI * 2) / this.petalCount);
                ctx.beginPath();
                ctx.ellipse(r/1.5, 0, r, r/1.2, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    drawJasmine(s) {
        ctx.save();
        ctx.fillStyle = "#f8f9fa"; 
        for (let i = 0; i < 5; i++) {
            ctx.rotate((Math.PI * 2) / 5);
            ctx.beginPath();
            ctx.ellipse(0, -s/1.2, s/3, s/1.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#e9ecef";
            ctx.stroke();
        }
        ctx.fillStyle = "#fee440";
        ctx.beginPath();
        ctx.arc(0, 0, s/6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    drawLily(s) {
        ctx.save();
        ctx.fillStyle = this.mainColor;
        for(let i = -1; i <= 1; i++) {
            ctx.save();
            ctx.rotate(i * 0.5);
            ctx.beginPath();
            ctx.ellipse(0, -s/1.5, s/2, s, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        ctx.restore();
    }

    drawStar(s) {
        ctx.save();
        ctx.fillStyle = this.mainColor;
        for (let i = 0; i < 6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-s/2, -s);
            ctx.lineTo(0, -s * 1.5);
            ctx.lineTo(s/2, -s);
            ctx.fill();
        }
        ctx.restore();
    }
}

// --- DİĞER SINIFLAR ---
class QuoteBubble {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.text = quotes[Math.floor(Math.random() * quotes.length)];
        this.opacity = 1;
        this.velocity = Math.random() * 0.5 + 0.5;
    }
    update() { this.y -= this.velocity; this.opacity -= 0.005; }
    draw() {
        if (this.opacity <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = "white";
        ctx.font = "italic 18px Arial";
        ctx.textAlign = "center";
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

class Particle {
    constructor(x, y, color) {
        this.x = x; this.y = y;
        this.size = Math.random() * 2 + 1;
        this.speedX = (Math.random() - 0.5) * 3;
        this.speedY = (Math.random() - 0.5) * 3;
        this.color = color;
        this.alpha = 1;
    }
    update() { this.x += this.speedX; this.y += this.speedY; this.alpha -= 0.01; }
    draw() {
        if (this.alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class Butterfly {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 10 + 8;
        this.angle = Math.random() * Math.PI * 2;
        this.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
    }
    update() {
        this.x += Math.cos(this.angle) * 1.5;
        this.y += Math.sin(this.angle) * 1.5;
        this.angle += (Math.random() - 0.5) * 0.1;
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
    }
    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(-3, 0, this.size, this.size/2, 0, 0, Math.PI * 2);
        ctx.ellipse(3, 0, this.size, this.size/2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// --- ANA DÖNGÜ VE OLAYLAR ---
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    time += 0.03;
    flowers.forEach(f => f.draw());
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        if (particles[i].alpha <= 0) particles.splice(i, 1);
    }
    butterflies.forEach(b => { b.update(); b.draw(); });
    for (let i = quoteBubbles.length - 1; i >= 0; i--) {
        quoteBubbles[i].update();
        quoteBubbles[i].draw();
        if (quoteBubbles[i].opacity <= 0) quoteBubbles.splice(i, 1);
    }
    requestAnimationFrame(animate);
}

window.addEventListener('mousedown', () => {
    if (!isMusicStarted) {
        playNextTrack();
        isMusicStarted = true;
    }
    playChime();

    if(overlay) {
        overlay.style.opacity = '0';
        setTimeout(() => overlay.style.display = 'none', 1000);
    }

    let newFlower = new Flower();
    
   
    let attempts = 0;
    while (attempts < 15) {
        let tooClose = flowers.some(f => Math.abs(f.x - newFlower.x) < 140);
        if (!tooClose) break;
        newFlower.x = 60 + Math.random() * (canvas.width - 120);
        attempts++;
    }

    flowers.push(newFlower);

 
    if (flowers.length > 25) {
        flowers.shift();
    }

   
    if (newFlower.type === 3) {
        for(let i=0; i<15; i++) {
            particles.push(new Particle(newFlower.x, canvas.height - 50, "white"));
        }
    }
});

function init() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

for (let i = 0; i < 4; i++) butterflies.push(new Butterfly());
window.addEventListener('resize', init);
init();
animate();