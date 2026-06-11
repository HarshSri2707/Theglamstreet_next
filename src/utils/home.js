export const ANIM_STYLE = `
  .reveal-section {
    opacity: 0;
    transform: translateX(-48px);
    transition: opacity 0.65s cubic-bezier(.4,0,.2,1), transform 0.65s cubic-bezier(.4,0,.2,1);
  }
  .reveal-section.visible {
    opacity: 1;
    transform: translateX(0);
  }
  .reveal-card {
    opacity: 0;
    transform: translateY(40px);
    transition: opacity 0.55s cubic-bezier(.4,0,.2,1), transform 0.55s cubic-bezier(.4,0,.2,1);
  }
  .reveal-card.visible {
    opacity: 1;
    transform: translateY(0);
  }
`;