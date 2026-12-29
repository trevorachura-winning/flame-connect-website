/**
 * Draws a matchday card (1080 x 1350, the 4:5 size WhatsApp Status and
 * Instagram both show well) on a canvas in the browser. Uses the page's own
 * club fonts and same-origin images, so nothing leaves the device until the
 * person chooses to share it.
 */
import type { Fixture, Sponsor } from "../../content/ballers";
import { formatKickoff } from "../../lib/ballers-match";

const W = 1080;
const H = 1350;
const NAVY = "#0b1433";
const BLUE = "#1f4fd1";
const CREAM = "#f2ede3";
const ORANGE = "#f4511e";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, maxW: number, start: number, min = 28) {
  let px = start;
  ctx.font = font(px);
  while (ctx.measureText(text).width > maxW && px > min) {
    px -= 2;
    ctx.font = font(px);
  }
  return px;
}

export type CardInput = {
  fixture: Fixture;
  club: string;
  league: string;
  season: string;
  host: string;
  sponsors: Sponsor[];
};

export async function drawMatchCard({ fixture: f, club, league, season, host, sponsors }: CardInput): Promise<Blob> {
  await Promise.all([
    document.fonts.load('800 120px "Bodoni Moda"'),
    document.fonts.load('italic 500 60px "Playfair Display"'),
  ]).catch(() => undefined);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not available");

  // Background: navy with a blue glow, like the posters.
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 360, 40, W / 2, 360, 760);
  glow.addColorStop(0, "rgba(31, 79, 209, 0.55)");
  glow.addColorStop(1, "rgba(31, 79, 209, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Faint wordmark behind everything.
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = CREAM;
  ctx.textAlign = "center";
  ctx.font = '900 300px "Bodoni Moda", Georgia, serif';
  ctx.fillText("BALLERS", W / 2, 600);
  ctx.restore();

  const crest = await loadImage("/ballers/crest.webp").catch(() => null);
  if (crest) ctx.drawImage(crest, W / 2 - 120, 90, 240, 267);

  const played = Boolean(f.score);
  ctx.textAlign = "center";

  ctx.fillStyle = ORANGE;
  ctx.font = '700 34px Montserrat, "Montserrat Variable", Arial, sans-serif';
  ctx.fillText(played ? "FULL TIME" : "MATCHDAY", W / 2, 430);

  ctx.fillStyle = CREAM;
  const home = f.home ? club : f.opponent;
  const away = f.home ? f.opponent : club;
  const serif = (px: number) => `800 ${px}px "Bodoni Moda", Georgia, serif`;
  const p1 = fit(ctx, home.toUpperCase(), serif, W - 140, 104);
  ctx.font = serif(p1);
  ctx.fillText(home.toUpperCase(), W / 2, 560);

  if (played) {
    // Score is written from the club's side; show it in home/away order.
    const [us, them] = f.score!.split(/[-:]/).map((n) => n.trim());
    const line = f.home ? `${us}  :  ${them}` : `${them}  :  ${us}`;
    ctx.fillStyle = ORANGE;
    ctx.font = '900 150px "Bodoni Moda", Georgia, serif';
    ctx.fillText(line, W / 2, 730);
  } else {
    ctx.fillStyle = "rgba(242, 237, 227, 0.8)";
    ctx.font = 'italic 500 72px "Playfair Display", Georgia, serif';
    ctx.fillText("vs", W / 2, 680);
  }

  ctx.fillStyle = CREAM;
  const p2 = fit(ctx, away.toUpperCase(), serif, W - 140, 104);
  ctx.font = serif(p2);
  ctx.fillText(away.toUpperCase(), W / 2, played ? 870 : 820);

  // Details panel.
  const panelY = 930;
  ctx.fillStyle = "rgba(242, 237, 227, 0.08)";
  ctx.beginPath();
  ctx.roundRect(90, panelY, W - 180, played && !f.note ? 120 : 170, 28);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = '600 38px Montserrat, "Montserrat Variable", Arial, sans-serif';
  ctx.fillText(formatKickoff(f), W / 2, panelY + 70, W - 220);
  const sub = played ? f.note : f.venue ?? "Venue to be confirmed";
  if (sub) {
    ctx.fillStyle = "rgba(242, 237, 227, 0.75)";
    ctx.font = 'italic 500 38px "Playfair Display", Georgia, serif';
    ctx.fillText(sub, W / 2, panelY + 128, W - 220);
  }

  // Sponsor strip on a cream band.
  const bandY = 1150;
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, bandY, W, H - bandY);
  const logos = (await Promise.all(sponsors.map((s) => loadImage(s.logo).catch(() => null)))).filter(Boolean) as HTMLImageElement[];
  const flame = await loadImage("/brand/flame-connect-logo.png").catch(() => null);
  if (flame) logos.push(flame);
  const slot = (W - 120) / Math.max(logos.length, 1);
  logos.forEach((img, i) => {
    const maxH = 78;
    const maxW = slot - 40;
    const scale = Math.min(maxH / img.height, maxW / img.width);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, 60 + slot * i + (slot - w) / 2, bandY + 30 + (maxH - h) / 2, w, h);
  });
  ctx.fillStyle = BLUE;
  ctx.font = '700 28px Montserrat, "Montserrat Variable", Arial, sans-serif';
  ctx.fillText(`${league}, ${season}  ·  ${host}`, W / 2, H - 40);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create image"))), "image/jpeg", 0.9));
}
