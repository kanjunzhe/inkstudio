export function generateId() {
  return "id_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
}

export function embedVideoLinks(html) {
  if (!html) return "";
  return html
    .replace(
      /https?:\/\/(?:www\.)?youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/g,
      '<div class="video-embed"><iframe src="https://www.youtube.com/embed/$1" frameborder="0" allowfullscreen></iframe></div>',
    )
    .replace(
      /https?:\/\/(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]+)/g,
      '<div class="video-embed"><iframe src="https://www.youtube.com/embed/$1" frameborder="0" allowfullscreen></iframe></div>',
    )
    .replace(
      /https?:\/\/(?:www\.)?bilibili\.com\/video\/([a-zA-Z0-9]+)/g,
      '<div class="video-embed"><iframe src="https://player.bilibili.com/player.html?bvid=$1" frameborder="0" allowfullscreen></iframe></div>',
    );
}
