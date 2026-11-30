const PLOT_IMAGES = [
  '/plots/chennai.jpg',
  '/plots/kelambakkam.jpg',
  '/plots/coimbatore.jpg',
  '/plots/madurai.jpg',
];

export function getPlotImageUrl(caseCode: string, _district?: string): string {
  const numMatch = caseCode.match(/(\d+)$/);
  const num = numMatch ? parseInt(numMatch[1], 10) : 0;
  // Wetland / lake-buffer parcel uses madurai green paddy aerial view
  if (caseCode === 'P24-CHN-105') {
    return '/plots/madurai.jpg';
  }
  return PLOT_IMAGES[num % 3];
}
