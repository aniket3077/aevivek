export type VideoCategory = string;

export interface VideoProject {
  id: string;
  title: string;
  fileName: string;
  category: VideoCategory;
  streamUrl: string;
  previewUrl: string;
  viewUrl: string;
  thumbnailUrl: string;
  fallbackThumbnailUrl: string;
}

export interface PortfolioPayload {
  projects: VideoProject[];
  categories: string[];
  categoryFolders: Record<string, string>;
  featuredByCategory: VideoProject[];
  syncedAt: string;
}

export const ROOT_DRIVE_FOLDER_ID = "1R6Kl5cAAljeVCI8PDDs65Mh94ASJv4tz";

export const DRIVE_PORTFOLIO_URL =
  "https://drive.google.com/drive/folders/1R6Kl5cAAljeVCI8PDDs65Mh94ASJv4tz?usp=drive_link";

export const CATEGORY_FOLDER_URLS: Record<string, string> = {
  Commercials: "https://drive.google.com/drive/folders/1ZAWF0ylhjx4VYLzfSqTtJ5u5KwTsoumt",
  "Cultural & Heritage": "https://drive.google.com/drive/folders/1Gb8S9j6atfB9Cqs5UPuRi_l3jL9Q8MoV",
  Events: "https://drive.google.com/drive/folders/1tbMfpXJg1WxCRZfHlAgIAMjPvIdfsodk",
  "Real Estate Edits": "https://drive.google.com/drive/folders/1qJy_54i0XeGsGIe_lwj-JmqoAYKJb6kM",
  "Wet'nJoy": "https://drive.google.com/drive/folders/1XFK5cPkhkMcJbln-m_Gdda2ZVzbhBrT6",
};

const PREFERRED_CATEGORY_VIDEO_IDS: Record<string, string> = {
  Commercials: "1NxVAiKr2Fb5iUleBtTb9urHqjBM-egAT", // Humsafar Travels
  "Cultural & Heritage": "1OrWoaxRaPqpVuE47IgUsE34hgNv9gSqZ", // Maharaja
  Events: "1-6zQFUUW_m3B24Z_lROBjywAlyj9Plc_", // Lupin 1
  "Real Estate Edits": "1patdMmjVTl872O0-p974yCgItJcSyqFi", // Pawar SkyOra 5
  "Wet'nJoy": "13NQhC7CL3bXmx3erORElQDkWj2xF6kKy", // WetnJoy 1
};

export function createVideo(
  id: string,
  fileName: string,
  title: string,
  category: VideoCategory,
): VideoProject {
  return {
    id,
    title,
    fileName,
    category,
    streamUrl: `/api/video/${id}`,
    previewUrl: `https://drive.google.com/file/d/${id}/preview`,
    viewUrl: `https://drive.google.com/file/d/${id}/view?usp=drive_link`,
    thumbnailUrl: `https://drive.google.com/thumbnail?id=${id}&sz=w1280`,
    fallbackThumbnailUrl: `https://lh3.googleusercontent.com/d/${id}=w1280`,
  };
}

export const VIDEO_PROJECTS: VideoProject[] = [
  // Commercials
  createVideo(
    "1NxVAiKr2Fb5iUleBtTb9urHqjBM-egAT",
    "Humsafar Travels.MP4",
    "Humsafar Travels",
    "Commercials",
  ),
  createVideo(
    "1nWWRUakRubYTWPEHAVkmCiUO6Ar3lJn8",
    "Humsafar Travels_2.MP4",
    "Humsafar Travels 2",
    "Commercials",
  ),
  createVideo(
    "1EoxZEP_HLDfHjl780xPF_rNrxpxn9KAY",
    "The Soul Store.MP4",
    "The Soul Store",
    "Commercials",
  ),

  // Cultural & Heritage
  createVideo(
    "1kB5RsHzRb4P-ZdbvC6tmo811gISv5dUU",
    "Kranti Chowk_1.MP4",
    "Kranti Chowk 1",
    "Cultural & Heritage",
  ),
  createVideo(
    "1Q5gCQuwQsM8dXnzx0l2vUbtP2mQv4y9f",
    "Kranti Chowk_2.MP4",
    "Kranti Chowk 2",
    "Cultural & Heritage",
  ),
  createVideo(
    "1OrWoaxRaPqpVuE47IgUsE34hgNv9gSqZ",
    "Maharaja.MP4",
    "Maharaja",
    "Cultural & Heritage",
  ),
  createVideo(
    "1kPY5lMYDO-Ug92ykvoEJjeUtysmLOT3T",
    "Paralcha Samrat.MP4",
    "Paralcha Samrat",
    "Cultural & Heritage",
  ),

  // Events
  createVideo("1V3M-6sGy6Ek3l00xyWcB5vW3fvmq4QEl", "Garba Edit.mp4", "Garba Edit", "Events"),
  createVideo("1-6zQFUUW_m3B24Z_lROBjywAlyj9Plc_", "Lupin_1.mp4", "Lupin 1", "Events"),
  createVideo(
    "1ZMwfjgTmGbP8H1fmd37h43HDF1yg85Lk",
    "Paradice Event_1.1.mp4",
    "Paradice Event 1.1",
    "Events",
  ),
  createVideo("1TBH-jY5Lp_k5sy86aE6qoS9dfdXdbVA2", "Romer.mp4", "Romer", "Events"),

  // Real Estate Edits
  createVideo("1-77u6FKYFa6WxxSgQlZatNl5rblSl8Io", "Final 2.mp4", "Final 2", "Real Estate Edits"),
  createVideo(
    "1patdMmjVTl872O0-p974yCgItJcSyqFi",
    "Pawar_SkyOra_5.mp4",
    "Pawar SkyOra 5",
    "Real Estate Edits",
  ),
  createVideo(
    "1RCAKzoLXhgfp9LwZnI1BxxwTv7hU3zaf",
    "ProfitBAY.mp4",
    "ProfitBAY",
    "Real Estate Edits",
  ),
  createVideo(
    "1kSEqpXfrf63DjdC2wRGGGq8xoKkB1-0B",
    "RealEstate2.mp4",
    "RealEstate2",
    "Real Estate Edits",
  ),
  createVideo(
    "16qHrQZi0L7-LFMaH5akt9o0sxmWgAul4",
    "StarView_2.mp4",
    "StarView 2",
    "Real Estate Edits",
  ),
  createVideo(
    "1ofq1FdTpFuTAQZLUKMKybl8aBAVV_z2A",
    "StarView_4.mp4",
    "StarView 4",
    "Real Estate Edits",
  ),

  // Wet'nJoy
  createVideo("13NQhC7CL3bXmx3erORElQDkWj2xF6kKy", "WetnJoy_1.MP4", "WetnJoy 1", "Wet'nJoy"),
  createVideo("1DT9OD94ASouTnmVPHjHol2W8FmjUg3ek", "WetnJoy_2.MP4", "WetnJoy 2", "Wet'nJoy"),
];

export function buildPortfolioPayload(
  projects: VideoProject[],
  categoryFolders: Record<string, string>,
  syncedAt = new Date().toISOString(),
): PortfolioPayload {
  const uniqueCategories: string[] = [];
  for (const name of Object.keys(categoryFolders)) {
    if (!uniqueCategories.includes(name)) uniqueCategories.push(name);
  }
  for (const p of projects) {
    if (!uniqueCategories.includes(p.category)) uniqueCategories.push(p.category);
  }

  const featuredByCategory = uniqueCategories
    .map((category) => {
      const preferredId = PREFERRED_CATEGORY_VIDEO_IDS[category];
      return (
        (preferredId ? projects.find((v) => v.id === preferredId) : undefined) ??
        projects.find((v) => v.category === category)
      );
    })
    .filter((v): v is VideoProject => Boolean(v));

  return {
    projects,
    categories: ["All Projects", ...uniqueCategories],
    categoryFolders,
    featuredByCategory,
    syncedAt,
  };
}

export const INITIAL_PORTFOLIO_PAYLOAD: PortfolioPayload = buildPortfolioPayload(
  VIDEO_PROJECTS,
  CATEGORY_FOLDER_URLS,
  "static",
);
