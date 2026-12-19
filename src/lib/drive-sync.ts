import {
  INITIAL_PORTFOLIO_PAYLOAD,
  ROOT_DRIVE_FOLDER_ID,
  VIDEO_PROJECTS,
  buildPortfolioPayload,
  createVideo,
  type PortfolioPayload,
  type VideoProject,
} from "@/data/videos";

interface ParsedEntry {
  id: string;
  href: string;
  title: string;
  isFolder: boolean;
  isVideo: boolean;
}

const FOLDER_NAME_ALIASES: Record<string, string> = {
  event: "Events",
  "realestate edits": "Real Estate Edits",
  "real estate edits": "Real Estate Edits",
  wetnjoy: "Wet'nJoy",
  "wet'njoy": "Wet'nJoy",
};

const VIDEO_EXT_RE = /\.(mp4|mov|m4v|webm|mkv|avi)$/i;
const CACHE_TTL_MS = 15_000;

interface CacheState {
  payload: PortfolioPayload;
  allowedIds: Set<string>;
  fetchedAt: number;
}

let cache: CacheState = {
  payload: INITIAL_PORTFOLIO_PAYLOAD,
  allowedIds: new Set(VIDEO_PROJECTS.map((v) => v.id)),
  fetchedAt: 0,
};

let inFlight: Promise<CacheState> | null = null;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)));
}

function normalizeCategoryName(folderName: string): string {
  const trimmed = folderName.trim();
  const alias = FOLDER_NAME_ALIASES[trimmed.toLowerCase()];
  return alias ?? trimmed;
}

function formatVideoTitle(fileName: string): string {
  return fileName.replace(VIDEO_EXT_RE, "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
}

function parseEmbeddedFolderEntries(html: string): ParsedEntry[] {
  const entries: ParsedEntry[] = [];
  const parts = html.split('<div class="flip-entry"');

  for (let i = 1; i < parts.length; i++) {
    const block = parts[i] ?? "";
    const idMatch = block.match(/^\s+id="entry-([^"]+)"/);
    const hrefMatch = block.match(/<a\s+href="([^"]+)"/);
    const titleMatch = block.match(/<div class="flip-entry-title">([^<]+)<\/div>/);

    const id = idMatch?.[1];
    const href = hrefMatch?.[1];
    const rawTitle = titleMatch?.[1];
    if (!id || !href || !rawTitle) continue;

    const title = decodeHtmlEntities(rawTitle).trim();
    const isFolder = href.includes("/folders/");
    const isVideo =
      !isFolder &&
      (block.includes('alt="Video"') || block.includes("type/video/") || VIDEO_EXT_RE.test(title));

    entries.push({ id, href, title, isFolder, isVideo });
  }

  return entries;
}

async function fetchFolderEntries(folderId: string): Promise<ParsedEntry[]> {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; PortfolioSync/1.0)",
    },
  });
  if (!res.ok) {
    throw new Error(`Google Drive folder ${folderId} returned HTTP ${res.status}`);
  }
  const html = await res.text();
  return parseEmbeddedFolderEntries(html);
}

async function syncFromDrive(): Promise<CacheState> {
  const rootEntries = await fetchFolderEntries(ROOT_DRIVE_FOLDER_ID);
  const folders = rootEntries.filter((e) => e.isFolder);
  const rootVideos = rootEntries.filter((e) => e.isVideo);

  const categoryFolders: Record<string, string> = {};
  const projects: VideoProject[] = [];

  const folderResults = await Promise.all(
    folders.map(async (folder) => {
      const category = normalizeCategoryName(folder.title);
      const folderUrl = `https://drive.google.com/drive/folders/${folder.id}`;
      try {
        const items = await fetchFolderEntries(folder.id);
        return { category, folderUrl, items };
      } catch (err) {
        console.error(`Failed to fetch Drive subfolder ${folder.title}:`, err);
        return { category, folderUrl, items: [] as ParsedEntry[] };
      }
    }),
  );

  for (const { category, folderUrl, items } of folderResults) {
    categoryFolders[category] = folderUrl;
    for (const item of items) {
      if (!item.isVideo) continue;
      projects.push(createVideo(item.id, item.title, formatVideoTitle(item.title), category));
    }
  }

  if (rootVideos.length > 0) {
    const rootCategory = "Featured";
    if (!categoryFolders[rootCategory]) {
      categoryFolders[rootCategory] =
        `https://drive.google.com/drive/folders/${ROOT_DRIVE_FOLDER_ID}`;
    }
    for (const item of rootVideos) {
      projects.push(createVideo(item.id, item.title, formatVideoTitle(item.title), rootCategory));
    }
  }

  if (projects.length === 0 && Object.keys(categoryFolders).length === 0) {
    throw new Error("Drive folder returned no entries");
  }

  const payload = buildPortfolioPayload(projects, categoryFolders, new Date().toISOString());
  const allowedIds = new Set(projects.map((p) => p.id));
  // Preserve static IDs in allowlist too so cached clients never 404 during transition
  for (const v of VIDEO_PROJECTS) {
    allowedIds.add(v.id);
  }

  return {
    payload,
    allowedIds,
    fetchedAt: Date.now(),
  };
}

async function getCache(forceRefresh = false): Promise<CacheState> {
  const now = Date.now();
  if (!forceRefresh && cache.fetchedAt > 0 && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache;
  }

  if (!inFlight) {
    inFlight = syncFromDrive()
      .then((next) => {
        cache = next;
        return next;
      })
      .catch((err) => {
        console.error("Live Drive sync failed; using cached/fallback portfolio:", err);
        return cache;
      })
      .finally(() => {
        inFlight = null;
      });
  }

  return inFlight;
}

export async function fetchLivePortfolio(forceRefresh = false): Promise<PortfolioPayload> {
  const state = await getCache(forceRefresh);
  return state.payload;
}

export async function isAllowedDriveVideoId(videoId: string): Promise<boolean> {
  if (!videoId || !/^[a-zA-Z0-9_-]{10,80}$/.test(videoId)) return false;
  const current = await getCache(false);
  if (current.allowedIds.has(videoId)) return true;
  // Refresh once if an unfamiliar ID is requested (e.g., brand-new upload)
  const refreshed = await getCache(true);
  return refreshed.allowedIds.has(videoId);
}
