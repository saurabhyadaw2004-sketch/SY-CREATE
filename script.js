const canvas = document.getElementById('scroll-canvas');
const context = canvas.getContext('2d');

const frameCount = 240;
const currentFramePath = index => `frames/frame_${(index + 1).toString().padStart(6, '0')}.png`;

const images = [];
const imageLoadState = new Array(frameCount).fill(false);
let imagesLoaded = 0;

let currentRenderedFrame = -1; // Set to -1 initially so frame 0 forces a draw
let targetFrame = 0;
let currentFrame = 0;

// Set canvas dimensions
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    drawFrame(Math.max(0, currentRenderedFrame)); // Redraw current frame on resize
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Preload images
for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFramePath(i);
    img.onload = () => {
        imageLoadState[i] = true;
        imagesLoaded++;
        if (i === 0) {
            drawFrame(0);
        }
    };
    images.push(img);
}

// Force reveal animations so text ALWAYS shows up even if images are slow
document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
        document.querySelectorAll('.reveal-onload').forEach(el => {
            el.classList.add('active');
        });
    }, 100);
    
    setTimeout(() => {
        document.querySelectorAll('.reveal-onload-delay').forEach(el => {
            el.classList.add('active');
        });
    }, 400);
});

function drawFrame(index) {
    if (index < 0 || index >= frameCount || !imageLoadState[index]) return;
    
    currentRenderedFrame = index;
    const img = images[index];
    
    // Object-fit cover math
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    
    let drawWidth, drawHeight, offsetX, offsetY;
    
    // Object-fit contain math (so video doesn't get cropped)
    if (canvasRatio > imgRatio) {
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    } else {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    }
    
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// Parallax Scroll Scrubbing (No sticky container needed)
function updateScrollProgress() {
    const scrolled = window.scrollY;
    const windowHeight = window.innerHeight;
    
    // As the hero section scrolls up out of view (scrollY goes from 0 to windowHeight)
    let progress = scrolled / windowHeight;
    if (progress > 1) progress = 1;
    if (progress < 0) progress = 0;
    
    // Show only a small portion of the video (e.g., 90 frames out of 240) smoothly
    const maxFramesToShow = 90; 
    targetFrame = progress * maxFramesToShow;
}

window.addEventListener('scroll', updateScrollProgress);
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();

// Animation Loop with Lerp for buttery smooth scrubbing
function renderLoop() {
    const smoothing = 0.06; // Slow and smooth follow
    currentFrame += (targetFrame - currentFrame) * smoothing;
    
    const roundedFrame = Math.round(currentFrame);
    
    // Only draw if the rounded frame changes
    if (roundedFrame !== currentRenderedFrame && roundedFrame >= 0 && roundedFrame < frameCount) {
        drawFrame(roundedFrame);
    }
    
    requestAnimationFrame(renderLoop);
}
renderLoop();

// Intersection Observer for Reveal Animations
document.addEventListener("DOMContentLoaded", () => {
    const reveals = document.querySelectorAll(".reveal");
    
    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -100px 0px"
    };
    
    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);
    
    reveals.forEach(reveal => {
        revealOnScroll.observe(reveal);
    });

    // Audio Toggle Logic
    document.querySelectorAll('.audio-toggle').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const video = btn.parentElement.querySelector('video');
            if (video) {
                video.muted = !video.muted;
                if (!video.muted) video.volume = 1.0;
                btn.innerHTML = video.muted ? '🔇' : '🔊';
            }
        });
    });
});
