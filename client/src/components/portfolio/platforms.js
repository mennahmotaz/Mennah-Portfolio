import {socialIcons} from "./socialIcons";
const strokes = {
  facebook:["Facebook","M15 3h-2c-3 0-4 2-4 5v14m-4-12h11"],
  tiktok:["TikTok","M14 3v13a5 5 0 1 1-5-5m5-8c1 4 3 6 7 6"],
  x:["X","M3 3h4l14 18h-4ZM20 3 5 21"],
  whatsapp:["WhatsApp","M4 17a9 9 0 1 1 4 3l-6 2Zm4-9q1 6 8 8l2-3-3-1-1 1q-3-1-4-4l1-1-2-2Z"],
  telegram:["Telegram","m2 11 20-8-4 18-6-5-4 3v-5Zm6 3L20 5"],
  pinterest:["Pinterest","M8 21l3-13m-3 7c-6-6 0-15 7-12 8 3 4 16-3 13l-2-2"],
  vimeo:["Vimeo","m2 9 4-3q2-1 3 3l2 7q1 2 3-1l4-6q0-2-3-1 3-7 7-3 1 5-9 15-4 4-6-1L4 9Z"],
  dribbble:["Dribbble","M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM7 4q7 7 10 16M3 11q10 1 15-6M6 19q5-9 15-6"],
  github:["GitHub","M8 21v-3q-5-1-5-6 0-2 2-4L5 4l4 2q3-1 6 0l4-2v4q2 2 2 4 0 5-5 6v3M8 19q-3 1-5-3"],
  discord:["Discord","m3 17 2-11 4-1 1 2h4l1-2 4 1 2 11-4 2-2-2H9l-2 2ZM8 12h1m5 0h1"],
  snapchat:["Snapchat","M6 10q-1-8 6-8t6 8l3 1-3 2q0 3 4 4l-4 1-1 2-3-1-2 2-3-2-3 1-1-2-3-1q5-2 4-4l-3-2Z"],
  threads:["Threads","M18 6q-3-5-9-3-7 3-5 13 2 8 11 5 7-3 3-8-4-4-9-1-3 4 1 5 6 2 5-6-1-6-6-3"],
  twitch:["Twitch","M3 3h19v13l-6 5h-5l-4 3v-4H3Zm7 4v6m6-6v6"],
  spotify:["Spotify","M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM6 9q7-3 13 1M7 13q6-2 10 1m-9 3q4-2 8 0"],
  soundcloud:["SoundCloud","M2 13v4m3-7v8m3-10v10m3-2V7q7-5 8 4 6 1 3 6H11"],
  medium:["Medium","M12 12a5 6 0 1 1-10 0 5 6 0 0 1 10 0Zm6 0a2 5 0 1 1-4 0 2 5 0 0 1 4 0Zm3-4v8"],
  website:["Website","M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q8 10 0 20-8-10 0-20Z"],
  custom:["Other platform","M9 15l6-6m-5-1 3-3a4 4 0 0 1 6 6l-3 3m-2 2-3 3a4 4 0 1 1-6-6l3-3"],
};
export const platforms={...socialIcons,...Object.fromEntries(Object.entries(strokes).map(([key,[label,path]])=>[key,{label,path,viewBox:"0 0 24 24",stroke:true}]))};
export function socialRows(contact={}) {
  return contact.socialLinks ?? Object.entries(socialIcons).map(([platform,{label}])=>({
    platform,label,url:contact[platform] || "",visible:true,image:{},
  }));
}
