import { TestBed } from '@angular/core/testing';
import { PerspectiveCamera, WebGLRenderer } from 'three';
import { vi } from 'vitest';

import { provideTranslocoTesting } from '@rikkle/shared';
import { InteractionManagerService } from './interaction-manager';
import { ObjectManagerService } from './object-manager';
import { PostProcessingManagerService } from './post-processing-manager';
import { SceneManagerService } from './scene-manager';

interface SceneManagerInternals {
  _renderer: WebGLRenderer;
  _camera: PerspectiveCamera;
  startRenderPipeline(canvas: HTMLCanvasElement, width: number, height: number): void;
}

function createMockCanvas(width = 800, height = 600): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  Object.defineProperty(canvas, 'clientWidth', { value: width, configurable: true });
  Object.defineProperty(canvas, 'clientHeight', { value: height, configurable: true });
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function createMockRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
  return {
    domElement: canvas,
    autoClear: true,
    toneMappingExposure: 1.0,
    setSize: vi.fn((w: number, h: number) => {
      canvas.width = w;
      canvas.height = h;
    }),
    dispose: vi.fn(),
  } as unknown as WebGLRenderer;
}

describe('SceneManagerService', () => {
  let service: SceneManagerService;
  let postProcessingManager: PostProcessingManagerService;
  let interactionManager: InteractionManagerService;
  let objectManager: ObjectManagerService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideTranslocoTesting()],
    });
    service = TestBed.inject(SceneManagerService);
    postProcessingManager = TestBed.inject(PostProcessingManagerService);
    interactionManager = TestBed.inject(InteractionManagerService);
    objectManager = TestBed.inject(ObjectManagerService);
  });

  afterEach(() => {
    service.ngOnDestroy();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('should be created with uninitialized WebGL status', () => {
    expect(service).toBeTruthy();
    expect(service.WebGLStatus).toBe('uninitialized');
  });

  it('should mark WebGL as unavailable gracefully when WebGL2RenderingContext is undefined', () => {
    vi.stubGlobal('WebGL2RenderingContext', undefined);
    const canvas = createMockCanvas();
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => service.InitScene(canvas)).not.toThrow();
    expect(service.WebGLStatus).toBe('unavailable');
    expect(canvas.dataset['webglStatus']).toBe('unavailable');
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('should log an error and mark WebGL as error when renderer creation fails in a WebGL-capable browser', () => {
    vi.stubGlobal('WebGL2RenderingContext', function MockWebGL2Context() {
      return {};
    });
    const canvas = createMockCanvas();
    vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(() => service.InitScene(canvas)).not.toThrow();
    expect(service.WebGLStatus).toBe('error');
    expect(canvas.dataset['webglStatus']).toBe('error');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to initialize WebGLRenderer:', expect.any(Error));
  });

  it('should surface post-processing initialization errors instead of swallowing them', () => {
    const canvas = createMockCanvas();
    const internals = service as unknown as SceneManagerInternals;
    internals._camera = new PerspectiveCamera(45, 800 / 600, 1, 50);
    internals._renderer = createMockRenderer(canvas);

    vi.spyOn(postProcessingManager, 'InitPostProcessing').mockImplementation(() => {
      throw new Error('Shader compilation failed');
    });

    expect(() => internals.startRenderPipeline(canvas, 800, 600)).toThrow('Shader compilation failed');
    expect(service.WebGLStatus).toBe('error');
    expect(canvas.dataset['webglStatus']).toBe('error');
  });

  it('should initialize render pipeline, resize, and dispose cleanly', () => {
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42);
    const cafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);

    const canvas = createMockCanvas(800, 600);
    const mockRenderer = createMockRenderer(canvas);
    const mockComposer = { render: vi.fn(), setSize: vi.fn() };
    const mockSMAAPass = { setSize: vi.fn() };

    const internals = service as unknown as SceneManagerInternals;
    internals._camera = new PerspectiveCamera(45, 800 / 600, 1, 50);
    internals._renderer = mockRenderer;

    vi.spyOn(postProcessingManager, 'InitPostProcessing').mockImplementation(() => undefined);
    vi.spyOn(postProcessingManager, 'Composer', 'get').mockReturnValue(
      mockComposer as unknown as PostProcessingManagerService['Composer'],
    );
    vi.spyOn(postProcessingManager, 'SMAAPass', 'get').mockReturnValue(
      mockSMAAPass as unknown as PostProcessingManagerService['SMAAPass'],
    );
    const updateAspectSpy = vi.spyOn(postProcessingManager, 'UpdateAspectRatio').mockImplementation(() => undefined);

    internals.startRenderPipeline(canvas, 800, 600);

    expect(service.WebGLStatus).toBe('ready');
    expect(canvas.dataset['webglStatus']).toBe('ready');
    expect(mockComposer.render).toHaveBeenCalledTimes(1);
    expect(rafSpy).toHaveBeenCalledTimes(1);

    // Resize to portrait dimensions with pixelRatio = 2
    Object.defineProperty(canvas, 'clientWidth', { value: 400, configurable: true });
    Object.defineProperty(canvas, 'clientHeight', { value: 800, configurable: true });
    service.UpdateSize(2);

    expect(mockRenderer.setSize).toHaveBeenCalledWith(800, 1600, false);
    expect(mockComposer.setSize).toHaveBeenCalledWith(800, 1600);
    expect(mockSMAAPass.setSize).toHaveBeenCalledWith(800, 1600);
    expect(updateAspectSpy).toHaveBeenCalledWith(800, 1600);

    // Dispose cleans up animation loop and sub-services
    const interactionDisposeSpy = vi.spyOn(interactionManager, 'Dispose');
    const objectDisposeSpy = vi.spyOn(objectManager, 'Dispose');

    service.ngOnDestroy();

    expect(cafSpy).toHaveBeenCalledWith(42);
    expect(interactionDisposeSpy).toHaveBeenCalledTimes(1);
    expect(objectDisposeSpy).toHaveBeenCalledTimes(1);
    expect(mockRenderer.dispose).toHaveBeenCalledTimes(1);
  });
});
