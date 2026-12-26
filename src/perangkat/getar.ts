/** Getaran singkat saat sesuatu berhasil. Perangkat yang tidak punya, atau yang mematikannya, mengabaikannya. */
export function getar(pola: number | number[]): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  navigator.vibrate?.(pola);
}
