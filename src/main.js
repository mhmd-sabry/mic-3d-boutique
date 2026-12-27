import './styles/main.css';
import { StoreRepository } from './data/storeRepository.js';
import { SoundEngine } from './audio/soundEngine.js';
import { BoutiqueScene } from './scene/boutiqueScene.js';
import { UIController } from './ui/uiController.js';
import { AdminStudio } from './ui/adminStudio.js';

function isWebGLSupported() {
  try {
    const canvas = document.createElement('canvas');
    return (
      Boolean(window.WebGL2RenderingContext && canvas.getContext('webgl2')) ||
      Boolean(canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

async function bootstrap() {
  const canvas = document.getElementById('gyre-canvas');
  const fallback = document.getElementById('webgl-fallback');
  const soundEngine = new SoundEngine();
  const repository = new StoreRepository();

  const [initialReels, settings] = await Promise.all([
    repository.loadReels(),
    repository.loadSettings()
  ]);

  let ui = null;
  let scene = null;

  if (isWebGLSupported()) {
    scene = new BoutiqueScene(canvas, initialReels, {
      isModalOpen: () => (ui ? ui.isModalOpen() : true),
      onPinsProject: (pins) => ui?.updateProjectedPins(pins),
      onWallChange: (wallKey) => ui?.onWallChange(wallKey),
      onZoomChange: (isZoomed, idx) => ui?.onZoomChange(isZoomed, idx),
      onFirstInteract: () => ui?.hideTourHint()
    });
  } else {
    fallback?.classList.remove('is-hidden');
  }

  ui = new UIController(initialReels, scene, soundEngine, repository);
  ui.applyStoreSettings(settings);
  ui.updateCatalog(initialReels, 0);

  // Private Owner-Only Admin Studio (hidden from shoppers; opens via #studio or Ctrl+Shift+M)
  new AdminStudio({
    repository,
    ui,
    scene,
    sound: soundEngine
  });

  // Deep linking directly to a specific product inside the 3D boutique
  const hashId = window.location.hash.replace('#', '');
  if (hashId && hashId !== 'studio' && hashId !== 'admin' && scene) {
    const targetIdx = initialReels.findIndex((r) => r.id === hashId);
    if (targetIdx >= 0) {
      ui.enterExperience(false);
      scene.zoomToProduct(targetIdx);
    }
  }
}

bootstrap();
