
const fileInput = document.getElementById("fileInput");
const uploadArea = document.getElementById("uploadArea");
const mediaGrid = document.getElementById("mediaGrid");
const counter = document.getElementById("counter");

const videoCount = document.getElementById("videoCount");
const imageCount = document.getElementById("imageCount");
const audioCount = document.getElementById("audioCount");

let mediaList = [];
let currentFilter = "all";

// Format ukuran file
function formatSize(bytes) {
    return bytes < 1024 * 1024
        ? (bytes / 1024).toFixed(1) + " KB"
        : (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

// Menentukan jenis media
function getMediaType(file) {
    if (file.type.startsWith("video/")) return "video";
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("audio/")) return "audio";
    return null;
}

// Upload media
function uploadMedia(files) {

    [...files].forEach(file => {

        const type = getMediaType(file);

        if (!type) {
            alert(file.name + " bukan file media yang didukung.");
            return;
        }

        const media = {
            id: crypto.randomUUID(),
            name: file.name,
            size: file.size,
            type: type,
            url: URL.createObjectURL(file)
        };

        mediaList.push(media);
    });

    renderMedia();
    fileInput.value = "";
}

// Membuat preview media
function createPreview(media) {

    const preview = document.createElement("div");
    preview.className = "media-preview";

    if (media.type === "image") {

        const img = document.createElement("img");
        img.src = media.url;
        img.alt = media.name;

        preview.appendChild(img);

    } else if (media.type === "video") {

        const video = document.createElement("video");
        video.src = media.url;
        video.controls = true;
        video.preload = "metadata";

        preview.appendChild(video);

    } else if (media.type === "audio") {

        const audio = document.createElement("audio");
        audio.src = media.url;
        audio.controls = true;
        audio.preload = "metadata";

        const icon = document.createElement("div");
        icon.className = "audio-icon";
        icon.textContent = "🎵";

        preview.append(icon, audio);
    }

    return preview;
}

// Menampilkan media
function renderMedia() {

    mediaGrid.innerHTML = "";

    const filtered = mediaList.filter(media =>
        currentFilter === "all" ||
        media.type === currentFilter
    );

    videoCount.textContent =
        mediaList.filter(m => m.type === "video").length;

    imageCount.textContent =
        mediaList.filter(m => m.type === "image").length;

    audioCount.textContent =
        mediaList.filter(m => m.type === "audio").length;

    counter.textContent = filtered.length + " Media";

    if (filtered.length === 0) {

        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = "📁 Belum ada media yang ditampilkan.";

        mediaGrid.appendChild(empty);
        return;
    }

    filtered.forEach(media => {

        const card = document.createElement("div");
        card.className = "media-card";

        const preview = createPreview(media);

        const info = document.createElement("div");
        info.className = "media-info";

        const name = document.createElement("div");
        name.className = "media-name";
        name.textContent = media.name;

        const size = document.createElement("div");
        size.className = "media-size";
        size.textContent =
            media.type.toUpperCase() + " • " +
            formatSize(media.size);

        const remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Hapus Media";

        remove.addEventListener("click", () => {

            URL.revokeObjectURL(media.url);

            mediaList = mediaList.filter(
                item => item.id !== media.id
            );

            renderMedia();
        });

        info.append(name, size, remove);
        card.append(preview, info);

        mediaGrid.appendChild(card);
    });
}

// Pilih file
fileInput.addEventListener("change", event => {
    uploadMedia(event.target.files);
});

// Drag and drop
uploadArea.addEventListener("dragover", event => {
    event.preventDefault();
    uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", event => {
    event.preventDefault();

    uploadArea.classList.remove("dragover");

    uploadMedia(event.dataTransfer.files);
});

// Filter kategori
document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".filter").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.type;

        renderMedia();
    });
});

// Jalankan awal
renderMedia();
