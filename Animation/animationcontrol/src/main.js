import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as TWEEN from 'three/addons/libs/tween.module.js';

// =====================================================================
// 配置常量 - 集中管理所有可配置项，便于维护和修改
// =====================================================================
const CONFIG = {
  // 路径配置
  PATHS: {
    SKELETON: '/models/Skeleton/',
    MESH: '/models/Mesh/'
  },
  
  // 文件列表配置 - 硬编码，便于管理和版本控制
  FILES: {
    SKELETON: [
      { value: 'Cat_Skeleton.glb', label: 'Cat Skeleton' },
      { value: 'Dog_Skeleton.glb', label: 'Dog Skeleton' }
    ],
    MESH: [
      { value: 'Cat_Blue.glb', label: 'Blue cat' },
      { value: 'Cat_Red.glb', label: 'Red cat' },
      { value: 'Cat.glb', label: 'Cat (With Texture)' },
      { value: 'Dog.glb', label: 'Dog (With Texture)' },
      { value: 'Cube_Cat.glb', label: 'Cube Cat' }
    ]
  },
  
  // 显示状态初始配置
  DISPLAY: {
    SHOW_MESH: true,
    SHOW_SKELETON: true
  },
  
  // 尺寸缩放配置
  SCALE: {
    MODEL: 1,
    SPHERE_RADIUS: 0.02,
    TUBE_RADIUS: 0.005,
    SPHERE_MULTIPLIER: 1,
    TUBE_MULTIPLIER: 1
  },
  
  // UI滑块配置
  UI_SLIDERS: {
    MODEL_SCALE: { min: 50, max: 300, step: 5 },
    SPHERE_SIZE: { min: 0.5, max: 2, step: 0.01 },
    TUBE_SIZE: { min: 0.25, max: 2, step: 0.01 }
  },
  
  // 场景配置
  SCENE: {
    BACKGROUND_COLOR: 0xf5f5f5,
    GRID_SIZE: 10,
    AXES_SIZE: 2
  },
  
  // 相机配置
  CAMERA: {
    FOV: 45,
    NEAR: 0.01,
    FAR: 1000,
    POSITION: { x: 0, y: 1, z: 5 },
    LOOK_AT: { x: 0, y: 0.5, z: 0 },
    TARGET: { x: 0, y: 0.5, z: 0 }
  },
  
  // 光照配置
  LIGHTING: {
    AMBIENT: { intensity: 1.2 },
    DIRECTIONAL: {
      intensity: 0.8,
      position: { x: 5, y: 10, z: 7.5 },
      shadow: {
        mapSize: { width: 2048, height: 2048 },
        camera: { near: 0.5, far: 500 }
      }
    }
  },
  
  // 动画配置 - 增强版
  ANIMATION: {
    DELTA_TIME: 0.01,
    CROSSFADE_DURATION: 0.5,
    
    // 动画类型配置（用于智能时长调整）
    ANIMATION_TYPES: {
      IDLE: { baseDuration: 1.0, tags: ['idle', 'stand', 'wait', 'rest'] },
      WALK: { baseDuration: 0.7, tags: ['walk', 'move', 'step'] },
      RUN: { baseDuration: 0.4, tags: ['run', 'sprint', 'dash'] },
      ATTACK: { baseDuration: 0.2, tags: ['attack', 'hit', 'punch', 'kick', 'slash', 'shoot'] },
      JUMP: { baseDuration: 0.3, tags: ['jump', 'leap', 'hop'] },
      FALL: { baseDuration: 0.3, tags: ['fall', 'drop'] },
      DEATH: { baseDuration: 0.8, tags: ['death', 'die', 'dead'] },
      EMOTE: { baseDuration: 0.6, tags: ['emote', 'wave', 'dance', 'cheer'] },
      DEFAULT: { baseDuration: 0.5 }
    },
    
    // 缓动曲线配置
    EASING: {
      LINEAR: TWEEN.Easing.Linear.None,
      QUAD_IN: TWEEN.Easing.Quadratic.In,
      QUAD_OUT: TWEEN.Easing.Quadratic.Out,
      QUAD_INOUT: TWEEN.Easing.Quadratic.InOut,
      CUBIC_IN: TWEEN.Easing.Cubic.In,
      CUBIC_OUT: TWEEN.Easing.Cubic.Out,
      CUBIC_INOUT: TWEEN.Easing.Cubic.InOut,
      SINE_IN: TWEEN.Easing.Sinusoidal.In,
      SINE_OUT: TWEEN.Easing.Sinusoidal.Out,
      SINE_INOUT: TWEEN.Easing.Sinusoidal.InOut,
      EXPONENTIAL_IN: TWEEN.Easing.Exponential.In,
      EXPONENTIAL_OUT: TWEEN.Easing.Exponential.Out,
      EXPONENTIAL_INOUT: TWEEN.Easing.Exponential.InOut,
      CIRCULAR_IN: TWEEN.Easing.Circular.In,
      CIRCULAR_OUT: TWEEN.Easing.Circular.Out,
      CIRCULAR_INOUT: TWEEN.Easing.Circular.InOut
    },
    
    // 默认缓动曲线
    DEFAULT_EASING: TWEEN.Easing.Sinusoidal.InOut,
    
    KEY_MAPPING: {
      49: 0, 50: 1, 51: 2, 52: 3, 53: 4,
      54: 5, 55: 6, 56: 7, 57: 8
    }
  },
  
  // 性能优化配置
  PERFORMANCE: {
    BONE_SPHERE_SEGMENTS: 8,
    BONE_TUBE_SEGMENTS: 8,
    SHADOW_MAP_TYPE: THREE.PCFSoftShadowMap,
    ANTIALIAS: true
  }
};

// =====================================================================
// 应用状态管理
// =====================================================================
class AppState {
  constructor() {
    this.showMesh = CONFIG.DISPLAY.SHOW_MESH;
    this.showSkeleton = CONFIG.DISPLAY.SHOW_SKELETON;
    
    this.modelScaleMultiplier = CONFIG.SCALE.MODEL;
    this.sphereSizeMultiplier = CONFIG.SCALE.SPHERE_MULTIPLIER;
    this.tubeSizeMultiplier = CONFIG.SCALE.TUBE_MULTIPLIER;
    this.baseScale = 1;
    
    this.hasMesh = false;
    this.currentSkeletonFile = '';
    this.currentMeshFile = '';
    
    // 动画状态 - 新增：保存当前动画进度
    this.animations = [];
    this.currentAnimIndex = 0;
    this.animationTransitionProgress = 0;
    this.isTransitioning = false;
    this.lastAnimationTime = 0; // 新增：记录上次动画的播放时间
    this.lastAnimationProgress = 0; // 新增：记录上次动画的进度百分比
  }
  
  get finalModelScale() {
    return this.baseScale * this.modelScaleMultiplier;
  }
  
  get finalSphereRadius() {
    return CONFIG.SCALE.SPHERE_RADIUS * this.finalModelScale * this.sphereSizeMultiplier;
  }
  
  get finalTubeRadius() {
    return CONFIG.SCALE.TUBE_RADIUS * this.finalModelScale * this.tubeSizeMultiplier;
  }
  
  updateScale(baseScale) {
    this.baseScale = baseScale;
  }
  
  updateMeshStatus(hasMesh) {
    this.hasMesh = hasMesh;
  }
  
  updateAnimations(animations) {
    this.animations = animations;
  }
  
  updateAnimationIndex(index) {
    this.currentAnimIndex = index;
  }
  
  updateTransitionState(progress, isTransitioning) {
    this.animationTransitionProgress = progress;
    this.isTransitioning = isTransitioning;
  }
  
  // 新增：保存动画进度信息
  saveAnimationProgress(currentAction) {
    if (currentAction && currentAction._clip) {
      this.lastAnimationTime = currentAction.time;
      this.lastAnimationProgress = currentAction.time / currentAction.getClip().duration;
    }
  }
  
  // 新增：获取保存的动画进度
  getSavedAnimationProgress() {
    return {
      time: this.lastAnimationTime,
      progress: this.lastAnimationProgress
    };
  }
}

// =====================================================================
// 工具函数
// =====================================================================
const Utils = {
  loadGLTF(loader, url) {
    return new Promise((resolve, reject) => {
      loader.load(
        url,
        resolve,
        (xhr) => {
          const percent = Math.round((xhr.loaded / xhr.total) * 100);
          console.log(`📊 加载进度: ${percent}%`);
        },
        reject
      );
    });
  },
  
  calculateBaseScale(model) {
    const bbox = new THREE.Box3().setFromObject(model);
    const size = bbox.getSize(new THREE.Vector3());
    const maxSize = Math.max(size.x, size.y, size.z);
    return maxSize > 0 ? 3 / maxSize : 1;
  },
  
  disposeObject(object) {
    if (!object) return;
    
    object.traverse((node) => {
      if (node.geometry) {
        node.geometry.dispose();
      }
      
      if (node.material) {
        if (Array.isArray(node.material)) {
          node.material.forEach(material => material.dispose());
        } else {
          node.material.dispose();
        }
      }
    });
    
    if (object.parent) {
      object.parent.remove(object);
    }
  },
  
  createBasicMaterial(color, opacity = 0.9) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthTest: false,
      depthWrite: false
    });
  },
  
  stringSimilarity(str1, str2) {
    if (!str1 || !str2) return 0;
    
    const s1 = str1.toLowerCase();
    const s2 = str2.toLowerCase();
    
    if (s1 === s2) return 1;
    
    const set1 = new Set(s1);
    const set2 = new Set(s2);
    let intersection = 0;
    
    for (const char of set1) {
      if (set2.has(char)) intersection++;
    }
    
    const union = set1.size + set2.size - intersection;
    return union > 0 ? intersection / union : 0;
  },
  
  extractAnimationKeywords(name) {
    if (!name) return [];
    
    const commonKeywords = [
      'idle', 'walk', 'run', 'sprint', 'attack', 'punch', 'kick',
      'jump', 'fall', 'death', 'die', 'stand', 'sit', 'crouch',
      'aim', 'shoot', 'reload', 'cast', 'spell', 'magic',
      'dance', 'wave', 'cheer', 'emote', 'taunt'
    ];
    
    const lowerName = name.toLowerCase();
    const foundKeywords = [];
    
    for (const keyword of commonKeywords) {
      if (lowerName.includes(keyword)) {
        foundKeywords.push(keyword);
      }
    }
    
    return foundKeywords;
  }
};

// =====================================================================
// UI管理模块
// =====================================================================
class UIManager {
  constructor(app) {
    this.app = app;
    this.elements = {};
    this.init();
  }
  
  init() {
    this.createMainPanel();
    this.createAnimationPanel();
    this.createTransitionPanel();
    this.applyStyles();
  }
  
  createMainPanel() {
    const panel = document.createElement('div');
    panel.className = 'control-panel';
    panel.innerHTML = '<h3>模型选择与参数调节</h3>';
    
    this.createSelectors(panel);
    this.createSwitches(panel);
    this.createSliders(panel);
    
    document.body.appendChild(panel);
    this.elements.panel = panel;
  }
  
  createSelectors(container) {
    const selectGroup = document.createElement('div');
    selectGroup.className = 'select-group';
    
    const skeletonSelect = this.createSelect(
      '选择骨骼文件：',
      CONFIG.FILES.SKELETON,
      '',
      (value) => this.app.switchSkeletonFile(value)
    );
    skeletonSelect.container.style.marginBottom = '15px';
    this.elements.skeletonSelect = skeletonSelect.select;
    selectGroup.appendChild(skeletonSelect.container);
    
    const meshSelect = this.createSelect(
      '选择Mesh文件：',
      CONFIG.FILES.MESH,
      '',
      (value) => this.app.switchMeshFile(value)
    );
    this.elements.meshSelect = meshSelect.select;
    selectGroup.appendChild(meshSelect.container);
    
    container.appendChild(selectGroup);
  }
  
  createSwitches(container) {
    const switchGroup = document.createElement('div');
    switchGroup.className = 'switch-group';
    
    this.elements.meshSwitch = this.createToggleSwitch(
      '显示Mesh模型',
      CONFIG.DISPLAY.SHOW_MESH,
      (checked) => this.app.toggleMesh(checked)
    );
    switchGroup.appendChild(this.elements.meshSwitch);
    
    this.elements.skeletonSwitch = this.createToggleSwitch(
      '显示骨骼标记',
      CONFIG.DISPLAY.SHOW_SKELETON,
      (checked) => this.app.toggleSkeleton(checked)
    );
    switchGroup.appendChild(this.elements.skeletonSwitch);
    
    container.appendChild(switchGroup);
  }
  
  createSliders(container) {
    this.elements.scaleSlider = this.createSlider(
      '模型整体大小',
      CONFIG.SCALE.MODEL * 100,
      CONFIG.UI_SLIDERS.MODEL_SCALE,
      (value) => this.app.setScaleMultiplier(value / 100)
    );
    container.appendChild(this.elements.scaleSlider);
    
    this.elements.sphereSlider = this.createSlider(
      '骨骼球大小',
      CONFIG.SCALE.SPHERE_MULTIPLIER * 100,
      { 
        min: CONFIG.UI_SLIDERS.SPHERE_SIZE.min * 100,
        max: CONFIG.UI_SLIDERS.SPHERE_SIZE.max * 100,
        step: CONFIG.UI_SLIDERS.SPHERE_SIZE.step * 100
      },
      (value) => this.app.setSphereMultiplier(value / 100)
    );
    container.appendChild(this.elements.sphereSlider);
    
    this.elements.tubeSlider = this.createSlider(
      '连接线粗细',
      CONFIG.SCALE.TUBE_MULTIPLIER * 100,
      {
        min: CONFIG.UI_SLIDERS.TUBE_SIZE.min * 100,
        max: CONFIG.UI_SLIDERS.TUBE_SIZE.max * 100,
        step: CONFIG.UI_SLIDERS.TUBE_SIZE.step * 100
      },
      (value) => this.app.setTubeMultiplier(value / 100)
    );
    container.appendChild(this.elements.tubeSlider);
  }
  
  createAnimationPanel() {
    const panel = document.createElement('div');
    panel.className = 'animation-panel';
    panel.innerHTML = `
      <h3>动画列表（按数字键切换）</h3>
      <ul id="animationList">请先选择骨骼文件</ul>
      <p>鼠标：左键旋转 | 滚轮缩放 | 右键平移</p>
    `;
    document.body.appendChild(panel);
    this.elements.animationPanel = panel;
  }
  
  createTransitionPanel() {
    const panel = document.createElement('div');
    panel.className = 'transition-panel';
    panel.innerHTML = `
      <h3>动画过渡控制</h3>
      <div class="transition-controls">
        <div class="transition-slider-group">
          <label>过渡时长: <span id="transitionDurationValue">${CONFIG.ANIMATION.CROSSFADE_DURATION.toFixed(2)}s</span></label>
          <input type="range" id="transitionDurationSlider" min="10" max="200" value="${CONFIG.ANIMATION.CROSSFADE_DURATION * 100}" step="5">
        </div>
        <div class="transition-sync-group">
          <label>同步模式:</label>
          <select id="transitionSyncMode">
            <option value="smart">智能同步</option>
            <option value="progress">进度同步</option>
            <option value="phase">相位同步</option>
            <option value="start">从头开始</option>
          </select>
        </div>
        <div class="transition-easing-group">
          <label>缓动曲线:</label>
          <select id="transitionEasing">
            <option value="SINE_INOUT">正弦出入</option>
            <option value="CUBIC_INOUT">立方出入</option>
            <option value="QUAD_INOUT">二次出入</option>
            <option value="EXPONENTIAL_OUT">指数淡出</option>
            <option value="LINEAR">线性</option>
          </select>
        </div>
        <div class="transition-info">
          <p>过渡进度: <span id="transitionProgress">0%</span></p>
          <div class="progress-bar">
            <div class="progress-fill" id="transitionProgressBar"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
    this.elements.transitionPanel = panel;
    
    this.bindTransitionEvents();
  }
  
  bindTransitionEvents() {
    const durationSlider = document.getElementById('transitionDurationSlider');
    const durationValue = document.getElementById('transitionDurationValue');
    const syncModeSelect = document.getElementById('transitionSyncMode');
    const easingSelect = document.getElementById('transitionEasing');
    
    if (durationSlider && durationValue) {
      durationSlider.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value) / 100;
        durationValue.textContent = value.toFixed(2) + 's';
        CONFIG.ANIMATION.CROSSFADE_DURATION = value;
      });
    }
    
    if (syncModeSelect) {
      syncModeSelect.addEventListener('change', (e) => {
        this.app.modelManager.transitionSettings.syncMode = e.target.value;
      });
    }
    
    if (easingSelect) {
      easingSelect.addEventListener('change', (e) => {
        const easingName = e.target.value;
        if (CONFIG.ANIMATION.EASING[easingName]) {
          this.app.modelManager.transitionSettings.easing = CONFIG.ANIMATION.EASING[easingName];
        }
      });
    }
  }
  
  updateTransitionProgress(progress) {
    const progressElement = document.getElementById('transitionProgress');
    const progressBar = document.getElementById('transitionProgressBar');
    
    if (progressElement) {
      progressElement.textContent = `${Math.round(progress * 100)}%`;
    }
    
    if (progressBar) {
      progressBar.style.width = `${progress * 100}%`;
    }
  }
  
  createSelect(labelText, options, initialValue, onChange) {
    const container = document.createElement('div');
    container.className = 'ui-select-container';
    
    const label = document.createElement('label');
    label.textContent = labelText;
    label.className = 'ui-select-label';
    
    const select = document.createElement('select');
    select.className = 'ui-select';
    
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = '请选择...';
    select.appendChild(defaultOption);
    
    options.forEach(option => {
      const optionElement = document.createElement('option');
      optionElement.value = option.value;
      optionElement.textContent = option.label;
      if (option.value === initialValue) {
        optionElement.selected = true;
      }
      select.appendChild(optionElement);
    });
    
    select.addEventListener('change', (e) => onChange(e.target.value));
    
    container.appendChild(label);
    container.appendChild(select);
    
    return { container, select };
  }
  
  createToggleSwitch(labelText, initialChecked, onChange) {
    const container = document.createElement('div');
    container.className = 'ui-toggle-container';
    
    const label = document.createElement('span');
    label.textContent = labelText;
    label.className = 'ui-toggle-label';
    
    const switchBtn = document.createElement('label');
    switchBtn.className = 'ui-switch';
    
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = initialChecked;
    
    input.addEventListener('change', (e) => {
      const checked = e.target.checked;
      onChange(checked);
      this.updateSwitchVisual(input, checked);
    });
    
    const slider = document.createElement('span');
    slider.className = 'ui-slider';
    slider.style.backgroundColor = initialChecked ? '#2196F3' : '#ccc';
    
    const sliderDot = document.createElement('span');
    sliderDot.className = 'ui-slider-dot';
    sliderDot.style.left = initialChecked ? '22px' : '2px';
    
    switchBtn.appendChild(input);
    switchBtn.appendChild(slider);
    switchBtn.appendChild(sliderDot);
    
    container.inputElement = input;
    container.sliderElement = slider;
    container.sliderDotElement = sliderDot;
    
    container.appendChild(label);
    container.appendChild(switchBtn);
    
    return container;
  }
  
  createSlider(labelText, initialValue, range, onChange) {
    const group = document.createElement('div');
    group.className = 'ui-slider-group';
    
    const label = document.createElement('div');
    label.className = 'ui-slider-label';
    
    const labelName = document.createElement('span');
    labelName.textContent = labelText;
    
    const valueDisplay = document.createElement('span');
    valueDisplay.textContent = initialValue.toFixed(1);
    
    label.appendChild(labelName);
    label.appendChild(valueDisplay);
    
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'ui-slider-input';
    slider.min = range.min;
    slider.max = range.max;
    slider.step = range.step;
    slider.value = initialValue;
    
    let timeoutId = null;
    slider.addEventListener('input', (e) => {
      const value = parseFloat(e.target.value);
      valueDisplay.textContent = value.toFixed(1);
      
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => onChange(value), 50);
    });
    
    group.appendChild(label);
    group.appendChild(slider);
    
    return group;
  }
  
  updateSwitchVisual(inputElement, checked) {
    const parent = inputElement.parentElement;
    const slider = parent.querySelector('.ui-slider');
    const sliderDot = parent.querySelector('.ui-slider-dot');
    
    if (checked) {
      slider.style.backgroundColor = '#2196F3';
      sliderDot.style.left = '22px';
    } else {
      slider.style.backgroundColor = '#ccc';
      sliderDot.style.left = '2px';
    }
  }
  
  updateAnimationList(animations, currentIndex) {
    const animList = document.getElementById('animationList');
    if (!animList) return;
    
    if (!animations || animations.length === 0) {
      animList.innerHTML = '<li>该骨骼文件没有动画</li>';
      return;
    }
    
    const fragment = document.createDocumentFragment();
    
    animations.forEach((anim, index) => {
      const listItem = document.createElement('li');
      listItem.style.margin = '5px 0';
      listItem.style.fontSize = '14px';
      
      const isActive = index === currentIndex;
      listItem.innerHTML = `
        ${isActive ? '▶️ ' : ''}数字键 ${index + 1}：${anim.name || `动画${index + 1}`}
        ${isActive ? '（当前播放）' : ''}
      `;
      fragment.appendChild(listItem);
    });
    
    animList.innerHTML = '';
    animList.appendChild(fragment);
  }
  
  updateMeshUI(hasMesh) {
    if (!this.elements.meshSwitch) return;
    
    const input = this.elements.meshSwitch.inputElement;
    const label = this.elements.meshSwitch.querySelector('.ui-toggle-label');
    
    if (hasMesh) {
      input.disabled = false;
      label.style.color = '';
      label.textContent = '显示Mesh模型';
    } else {
      input.disabled = true;
      label.style.color = '#999';
      label.textContent = '显示Mesh模型（无Mesh）';
      this.updateSwitchVisual(input, false);
    }
  }
  
  applyStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .control-panel {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 20px;
        background: rgba(255, 255, 255, 0.95);
        border-radius: 8px;
        box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
        z-index: 100;
        width: 320px;
        font-family: Arial, sans-serif;
      }
      
      .control-panel h3 {
        margin: 0 0 15px 0;
        font-size: 16px;
      }
      
      .select-group {
        margin-bottom: 20px;
        padding-bottom: 15px;
        border-bottom: 1px solid #eee;
      }
      
      .ui-select-container {
        display: flex;
        flex-direction: column;
        margin-bottom: 10px;
      }
      
      .ui-select-label {
        margin-bottom: 5px;
        font-size: 14px;
        font-weight: bold;
      }
      
      .ui-select {
        padding: 6px 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 14px;
        background: white;
      }
      
      .ui-select:focus {
        outline: none;
        border-color: #2196F3;
        box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.1);
      }
      
      .switch-group {
        margin-bottom: 20px;
        padding-bottom: 15px;
        border-bottom: 1px solid #eee;
      }
      
      .ui-toggle-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
        font-size: 14px;
      }
      
      .ui-switch {
        display: inline-block;
        width: 40px;
        height: 20px;
        position: relative;
        cursor: pointer;
      }
      
      .ui-switch input {
        opacity: 0;
        width: 0;
        height: 0;
      }
      
      .ui-slider {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        border-radius: 20px;
        transition: .4s;
      }
      
      .ui-slider-dot {
        position: absolute;
        height: 16px;
        width: 16px;
        bottom: 2px;
        background-color: white;
        border-radius: 50%;
        transition: .4s;
      }
      
      .ui-slider-group {
        margin-bottom: 15px;
      }
      
      .ui-slider-label {
        display: flex;
        justify-content: space-between;
        margin-bottom: 5px;
        font-size: 14px;
      }
      
      .ui-slider-input {
        width: 100%;
      }
      
      .animation-panel {
        position: fixed;
        top: 20px;
        left: 20px;
        padding: 15px;
        background: rgba(255, 255, 255, 0.9);
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        font-family: Arial, sans-serif;
        z-index: 100;
        max-width: 300px;
      }
      
      .animation-panel h3 {
        margin: 0 0 10px 0;
        font-size: 16px;
      }
      
      .animation-panel ul {
        margin: 0;
        padding-left: 20px;
      }
      
      .animation-panel p {
        margin: 10px 0 0 0;
        font-size: 14px;
        color: #666;
      }
      
      .transition-panel {
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 15px;
        background: rgba(255, 255, 255, 0.95);
        border-radius: 8px;
        box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
        font-family: Arial, sans-serif;
        z-index: 100;
        width: 320px;
      }
      
      .transition-panel h3 {
        margin: 0 0 15px 0;
        font-size: 16px;
      }
      
      .transition-controls {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      
      .transition-slider-group,
      .transition-sync-group,
      .transition-easing-group {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 14px;
      }
      
      .transition-slider-group input {
        width: 60%;
      }
      
      .transition-sync-group select,
      .transition-easing-group select {
        width: 60%;
        padding: 4px 8px;
        border: 1px solid #ddd;
        border-radius: 4px;
      }
      
      .transition-info {
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid #eee;
      }
      
      .transition-info p {
        margin: 0 0 8px 0;
        font-size: 14px;
      }
      
      .progress-bar {
        width: 100%;
        height: 8px;
        background: #eee;
        border-radius: 4px;
        overflow: hidden;
      }
      
      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #4CAF50, #8BC34A);
        width: 0%;
        transition: width 0.1s ease;
      }
    `;
    document.head.appendChild(style);
  }
}

// =====================================================================
// 场景管理模块
// =====================================================================
class SceneManager {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    
    this.init();
  }
  
  init() {
    this.createScene();
    this.createCamera();
    this.createRenderer();
    this.createControls();
    this.setupLighting();
    this.setupHelpers();
    this.setupResizeHandler();
  }
  
  createScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(CONFIG.SCENE.BACKGROUND_COLOR);
  }
  
  createCamera() {
    this.camera = new THREE.PerspectiveCamera(
      CONFIG.CAMERA.FOV,
      window.innerWidth / window.innerHeight,
      CONFIG.CAMERA.NEAR,
      CONFIG.CAMERA.FAR
    );
    
    this.camera.position.set(
      CONFIG.CAMERA.POSITION.x,
      CONFIG.CAMERA.POSITION.y,
      CONFIG.CAMERA.POSITION.z
    );
    
    this.camera.lookAt(
      CONFIG.CAMERA.LOOK_AT.x,
      CONFIG.CAMERA.LOOK_AT.y,
      CONFIG.CAMERA.LOOK_AT.z
    );
  }
  
  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: CONFIG.PERFORMANCE.ANTIALIAS,
      alpha: false
    });
    
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = CONFIG.PERFORMANCE.SHADOW_MAP_TYPE;
    
    document.body.appendChild(this.renderer.domElement);
  }
  
  createControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enablePan = true;
    this.controls.enableZoom = true;
    this.controls.enableRotate = true;
    this.controls.target.set(
      CONFIG.CAMERA.TARGET.x,
      CONFIG.CAMERA.TARGET.y,
      CONFIG.CAMERA.TARGET.z
    );
  }
  
  setupLighting() {
    const ambientLight = new THREE.AmbientLight(
      0xffffff,
      CONFIG.LIGHTING.AMBIENT.intensity
    );
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(
      0xffffff,
      CONFIG.LIGHTING.DIRECTIONAL.intensity
    );
    
    directionalLight.position.set(
      CONFIG.LIGHTING.DIRECTIONAL.position.x,
      CONFIG.LIGHTING.DIRECTIONAL.position.y,
      CONFIG.LIGHTING.DIRECTIONAL.position.z
    );
    
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = CONFIG.LIGHTING.DIRECTIONAL.shadow.mapSize.width;
    directionalLight.shadow.mapSize.height = CONFIG.LIGHTING.DIRECTIONAL.shadow.mapSize.height;
    directionalLight.shadow.camera.near = CONFIG.LIGHTING.DIRECTIONAL.shadow.camera.near;
    directionalLight.shadow.camera.far = CONFIG.LIGHTING.DIRECTIONAL.shadow.camera.far;
    
    this.scene.add(directionalLight);
  }
  
  setupHelpers() {
    const gridHelper = new THREE.GridHelper(
      CONFIG.SCENE.GRID_SIZE,
      CONFIG.SCENE.GRID_SIZE,
      0xcccccc,
      0xcccccc
    );
    gridHelper.receiveShadow = true;
    this.scene.add(gridHelper);
    
    const axesHelper = new THREE.AxesHelper(CONFIG.SCENE.AXES_SIZE);
    this.scene.add(axesHelper);
  }
  
  setupResizeHandler() {
    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      }, 100);
    };
    
    window.addEventListener('resize', handleResize);
  }
  
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  
  dispose() {
    this.renderer.dispose();
    this.controls.dispose();
    
    while(this.scene.children.length > 0) {
      const object = this.scene.children[0];
      Utils.disposeObject(object);
      this.scene.remove(object);
    }
  }
}

// =====================================================================
// 模型管理模块 - 主要修改部分
// =====================================================================
class ModelManager {
  constructor(app) {
    this.app = app;
    this.loader = new GLTFLoader();
    
    // 模型引用
    this.meshModel = null;
    this.animSkeletonModel = null;
    
    // 动画系统
    this.mixer = null;
    this.currentAnimAction = null;
    this.previousAnimAction = null;
    this.animationClips = [];
    this.animationActions = [];
    
    // 动画状态管理
    this.animationState = {
      isTransitioning: false,
      transitionProgress: 0,
      transitionStartTime: 0,
      transitionDuration: CONFIG.ANIMATION.CROSSFADE_DURATION,
      oldActionWeight: 1,
      newActionWeight: 0
    };
    
    // 过渡设置
    this.transitionSettings = {
      syncMode: 'smart',
      easing: CONFIG.ANIMATION.DEFAULT_EASING,
      defaultDuration: CONFIG.ANIMATION.CROSSFADE_DURATION
    };
    
    // TWEEN动画管理器
    this.activeTweens = [];
    
    // 材质缓存
    this.materialCache = {
      sphere: Utils.createBasicMaterial(0xff0000),
      tube: Utils.createBasicMaterial(0xffff00)
    };
    
    // 事件处理器
    this.keyboardHandler = null;
    
    // 新增：保存切换Mesh前的动画状态
    this.savedAnimationState = {
      index: -1,
      time: 0,
      progress: 0,
      weight: 1
    };
  }
  
  async initialize() {
    try {
      if (CONFIG.FILES.SKELETON.length > 0) {
        const firstSkeleton = CONFIG.FILES.SKELETON[0].value;
        await this.loadSkeleton(firstSkeleton);
      }
      
      if (CONFIG.FILES.MESH.length > 0) {
        const firstMesh = CONFIG.FILES.MESH[0].value;
        await this.loadMesh(firstMesh);
      }
    } catch (error) {
      console.error('模型初始化失败:', error);
      this.app.ui.updateAnimationList([], -1);
    }
  }
  
  async loadSkeleton(filename) {
    if (!filename) return;
    
    this.app.state.currentSkeletonFile = filename;
    const filepath = `${CONFIG.PATHS.SKELETON}${filename}`;
    
    try {
      const gltf = await Utils.loadGLTF(this.loader, filepath);
      
      console.log(`✅ 骨骼文件加载成功: ${filename}`, {
        动画数量: gltf.animations.length
      });
      
      // 清理之前的骨骼模型
      this.disposeModel(this.animSkeletonModel);
      
      this.animSkeletonModel = gltf.scene;
      this.animSkeletonModel.visible = false;
      
      // 存储动画数据
      this.animationClips = gltf.animations;
      this.app.state.updateAnimations(gltf.animations);
      
      // 如果已有Mesh模型，设置动画
      if (this.meshModel) {
        this.setupAnimations();

        // 切换骨骼之后播放动画
        setTimeout(() => this.playAnimation(0), 50);
      }
      
    } catch (error) {
      console.error(`❌ 骨骼文件加载失败: ${filepath}`, error);
      throw error;
    }
  }
  
  async loadMesh(filename) {
    if (!filename) return;
    
    // 新增：保存当前动画状态（如果有）
    this.saveCurrentAnimationState();
    
    this.app.state.currentMeshFile = filename;
    const filepath = `${CONFIG.PATHS.MESH}${filename}`;
    
    try {
      const gltf = await Utils.loadGLTF(this.loader, filepath);
      
      console.log(`✅ Mesh文件加载成功: ${filename}`);
      
      // 清理之前的Mesh模型
      this.disposeModel(this.meshModel);
      
      this.meshModel = gltf.scene;
      
      // 设置模型属性
      this.setupMeshModel();
      
      // 创建骨骼标记
      this.app.skeletonManager.createMarkers(this.meshModel);
      
      // 设置动画（如果已有动画数据）
      if (this.animationClips.length > 0) {
        this.setupAnimations();
        
        // 新增：恢复之前保存的动画状态
        this.restoreAnimationState();
      }
      
    } catch (error) {
      console.error(`❌ Mesh文件加载失败: ${filepath}`, error);
      throw error;
    }
  }
  
  /**
   * 新增：保存当前动画状态
   */
  saveCurrentAnimationState() {
    if (this.currentAnimAction && this.currentAnimAction._clip) {
      const currentIndex = this.app.state.currentAnimIndex;
      const currentTime = this.currentAnimAction.time;
      const clipDuration = this.currentAnimAction.getClip().duration;
      const currentProgress = currentTime / clipDuration;
      const currentWeight = this.currentAnimAction.getEffectiveWeight();
      
      this.savedAnimationState = {
        index: currentIndex,
        time: currentTime,
        progress: currentProgress,
        weight: currentWeight,
        clipName: this.currentAnimAction._clip.name
      };
      
      console.log(`💾 保存动画状态: 索引=${currentIndex}, 时间=${currentTime.toFixed(2)}s, 进度=${(currentProgress*100).toFixed(1)}%`);
      
      // 同时更新AppState中的保存进度
      this.app.state.saveAnimationProgress(this.currentAnimAction);
    } else {
      this.savedAnimationState = {
        index: -1,
        time: 0,
        progress: 0,
        weight: 1,
        clipName: ''
      };
    }
  }
  
  /**
   * 新增：恢复之前保存的动画状态
   */
  restoreAnimationState() {
    if (this.savedAnimationState.index >= 0 && 
        this.savedAnimationState.index < this.animationActions.length) {
      
      const savedState = this.savedAnimationState;
      const targetAction = this.animationActions[savedState.index];
      
      if (targetAction && targetAction._clip) {
        // 设置动画时间
        targetAction.time = savedState.time;
        
        // 设置动画权重
        targetAction.setEffectiveWeight(savedState.weight);
        
        // 播放动画
        targetAction.play();
        
        // 更新当前动画引用
        this.currentAnimAction = targetAction;
        this.app.state.updateAnimationIndex(savedState.index);
        
        console.log(`🔄 恢复动画状态: 索引=${savedState.index}, 时间=${savedState.time.toFixed(2)}s`);
        
        // 更新UI
        this.app.ui.updateAnimationList(this.animationClips, savedState.index);
      } else {
        // 如果无法恢复，播放默认动画
        this.playAnimation(0);
      }
    } else if (this.animationActions.length > 0) {
      // 如果没有保存的状态，播放第一个动画
      this.playAnimation(0);
    }
  }
  
  setupMeshModel() {
    // 检测是否有Mesh
    let hasMesh = false;
    this.meshModel.traverse((node) => {
      if (node.isMesh) hasMesh = true;
    });
    this.app.state.updateMeshStatus(hasMesh);
    this.app.ui.updateMeshUI(hasMesh);
    
    // 计算并应用缩放
    const baseScale = Utils.calculateBaseScale(this.meshModel);
    this.app.state.updateScale(baseScale);
    this.applyModelScale();
    
    // 设置模型显示属性
    if (hasMesh) {
      this.meshModel.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;
        }
      });
      this.meshModel.visible = this.app.state.showMesh;
    } else {
      this.meshModel.visible = false;
    }
    
    // 添加到场景
    this.app.sceneManager.scene.add(this.meshModel);
  }
  
  setupAnimations() {
    if (!this.meshModel) return;
    
    console.log('🎬 设置动画系统...');
    
    // 清理之前的动画系统
    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer.uncacheRoot(this.meshModel);
      this.currentAnimAction = null;
      this.previousAnimAction = null;
    }
    
    // 停止所有TWEEN动画
    this.stopAllTweens();
    
    // 创建动画混合器
    this.mixer = new THREE.AnimationMixer(this.meshModel);
    this.animationActions = [];
    
    // 为每个动画剪辑创建动作
    this.animationClips.forEach((clip, index) => {
      try {
        const newClip = clip.clone();
        const action = this.mixer.clipAction(newClip);
        
        // 设置初始状态
        action.setEffectiveWeight(0);
        action.setLoop(THREE.LoopRepeat, Infinity);
        
        this.animationActions.push(action);
        console.log(`动画 ${index + 1}: ${clip.name || '未命名动画'} (时长: ${clip.duration.toFixed(2)}s)`);
      } catch (error) {
        console.error(`动画 ${index + 1} 创建失败:`, error);
      }
    });
    
    // 设置键盘控制
    this.setupKeyboardControls();
  }
  
  /**
   * 高级动画播放方法（带平滑过渡）
   */
  playAnimation(index, options = {}) {
    if (index < 0 || index >= this.animationActions.length) {
      console.warn(`动画索引 ${index} 超出范围`);
      return;
    }
    
    const newAction = this.animationActions[index];
    
    // 如果正在播放的就是这个动画，不进行任何操作（除非强制重启）
    if (this.currentAnimAction === newAction && !options.forceRestart) {
      console.log('⚠️ 已经在播放此动画');
      return;
    }
    
    // 停止所有正在进行的过渡
    this.stopAllTweens();
    this.animationState.isTransitioning = false;
    
    // 保存旧动作（如果有）
    const oldAction = this.currentAnimAction;
    
    // 更新当前动作
    this.previousAnimAction = oldAction;
    this.currentAnimAction = newAction;
    
    // 获取过渡参数
    const transitionParams = this.getTransitionParameters(oldAction, newAction, options);
    
    // 同步动画时间轴
    this.synchronizeAnimations(oldAction, newAction, transitionParams.syncMode);
    
    // 执行带缓动曲线的权重过渡
    this.executeWeightTransition(oldAction, newAction, transitionParams);
    
    // 更新应用状态
    this.app.state.updateAnimationIndex(index);
    this.app.ui.updateAnimationList(this.animationClips, index);
    
    // 记录过渡开始
    this.animationState.isTransitioning = true;
    this.animationState.transitionStartTime = performance.now();
    this.animationState.transitionDuration = transitionParams.duration;
    this.animationState.transitionProgress = 0;
    
    console.log(`🎬 动画过渡: ${oldAction ? this.getAnimationName(oldAction) : '无'} → ${this.getAnimationName(newAction)}`);
    console.log(`  时长: ${transitionParams.duration.toFixed(2)}s, 同步模式: ${transitionParams.syncMode}`);
  }
  
  getTransitionParameters(oldAction, newAction, options) {
    const params = {
      duration: options.duration || this.transitionSettings.defaultDuration,
      syncMode: options.syncMode || this.transitionSettings.syncMode,
      easing: options.easing || this.transitionSettings.easing,
      forceRestart: options.forceRestart || false
    };
    
    if (!options.duration) {
      params.duration = this.getSmartTransitionDuration(oldAction, newAction);
    }
    
    if (!options.syncMode && this.transitionSettings.syncMode === 'smart') {
      params.syncMode = this.determineSmartSyncMode(oldAction, newAction);
    }
    
    return params;
  }
  
  getSmartTransitionDuration(oldAction, newAction) {
    let duration = CONFIG.ANIMATION.CROSSFADE_DURATION;
    
    if (!oldAction) return duration * 0.5;
    
    const oldType = this.getAnimationType(oldAction);
    const newType = this.getAnimationType(newAction);
    
    const oldDuration = oldType.baseDuration;
    const newDuration = newType.baseDuration;
    
    if (oldDuration <= 0.3 && newDuration <= 0.3) {
      duration = Math.min(oldDuration, newDuration) * 0.8;
    } else if (oldDuration >= 0.8 && newDuration >= 0.8) {
      duration = Math.max(oldDuration, newDuration) * 1.2;
    } else {
      duration = (oldDuration + newDuration) / 2;
    }
    
    return Math.max(0.1, Math.min(duration, 2.0));
  }
  
  getAnimationType(action) {
    if (!action || !action._clip || !action._clip.name) {
      return CONFIG.ANIMATION.ANIMATION_TYPES.DEFAULT;
    }
    
    const clipName = action._clip.name.toLowerCase();
    const types = CONFIG.ANIMATION.ANIMATION_TYPES;
    
    for (const [typeName, typeConfig] of Object.entries(types)) {
      if (typeName === 'DEFAULT') continue;
      
      for (const tag of typeConfig.tags) {
        if (clipName.includes(tag)) {
          return typeConfig;
        }
      }
    }
    
    return types.DEFAULT;
  }
  
  determineSmartSyncMode(oldAction, newAction) {
    if (!oldAction) return 'start';
    
    const oldClip = oldAction._clip;
    const newClip = newAction._clip;
    
    const oldKeywords = Utils.extractAnimationKeywords(oldClip.name);
    const newKeywords = Utils.extractAnimationKeywords(newClip.name);
    
    const commonKeywords = oldKeywords.filter(keyword => 
      newKeywords.includes(keyword)
    );
    
    if (commonKeywords.length > 0) {
      return 'progress';
    }
    
    const durationRatio = oldClip.duration / newClip.duration;
    
    if (durationRatio > 0.75 && durationRatio < 1.25) {
      return 'phase';
    }
    
    return 'start';
  }
  
  synchronizeAnimations(oldAction, newAction, syncMode) {
    if (!oldAction) {
      newAction.time = 0;
      return;
    }
    
    const oldTime = oldAction.time;
    const oldDuration = oldAction.getClip().duration;
    const newDuration = newAction.getClip().duration;
    
    switch (syncMode) {
      case 'progress':
        const progress = oldTime / oldDuration;
        newAction.time = progress * newDuration;
        break;
        
      case 'phase':
        newAction.time = oldTime % newDuration;
        break;
        
      case 'start':
        newAction.time = 0;
        break;
        
      case 'smart':
      default:
        const oldProgress = oldTime / oldDuration;
        
        if (oldProgress > 0.9) {
          newAction.time = 0;
        } else {
          newAction.time = oldProgress * newDuration;
        }
        break;
    }
    console.log(`⏱️  时间轴同步: 旧时间=${oldTime?.toFixed(2)}s, 新时间=${newAction.time.toFixed(2)}s, 模式=${syncMode}`);
    newAction.reset();
    newAction.paused = false;
    newAction.setEffectiveTimeScale(1);
  }
  
  executeWeightTransition(oldAction, newAction, params) {
    console.log(`🔧 权重过渡: ${oldAction?._clip?.name || '无'} -> ${newAction._clip.name}, 时长: ${params.duration}s, 模式: ${params.syncMode}`);
    if (oldAction) {
      oldAction.setEffectiveWeight(1);
      oldAction.play();
    }
    
    newAction.setEffectiveWeight(0);
    newAction.play();
    
    const weightData = {
      oldWeight: oldAction ? 1 : 0,
      newWeight: 0,
      progress: 0
    };
    
    const weightTween = new TWEEN.Tween(weightData)
      .to({ 
        oldWeight: 0, 
        newWeight: 1,
        progress: 1
      }, params.duration * 1000)
      .easing(params.easing)
      .onUpdate(() => {
        if (oldAction) {
          oldAction.setEffectiveWeight(weightData.oldWeight);
        }
        newAction.setEffectiveWeight(weightData.newWeight);
        
        this.animationState.oldActionWeight = weightData.oldWeight;
        this.animationState.newActionWeight = weightData.newWeight;
        this.animationState.transitionProgress = weightData.progress;
        
        if (this.app.ui.updateTransitionProgress) {
          this.app.ui.updateTransitionProgress(weightData.progress);
        }
        
        this.app.state.updateTransitionState(weightData.progress, true);
      })
      .onComplete(() => {
        if (oldAction && oldAction !== newAction) {
          oldAction.setEffectiveWeight(0);
          oldAction.stop();
        }
        
        newAction.setEffectiveWeight(1);
        
        this.animationState.isTransitioning = false;
        this.animationState.transitionProgress = 1;
        
        this.activeTweens = this.activeTweens.filter(t => t !== weightTween);
        
        this.app.state.updateTransitionState(1, false);
        
        console.log(`✅ 动画过渡完成: ${this.getAnimationName(newAction)}`);
      })
      .onStop(() => {
        this.activeTweens = this.activeTweens.filter(t => t !== weightTween);
      });
    
    weightTween.start();
    this.activeTweens.push(weightTween);
  }
  
  getAnimationName(action) {
    if (!action || !action._clip) return '未知动画';
    return action._clip.name || '未命名动画';
  }
  
  stopAllTweens() {
    this.activeTweens.forEach(tween => {
      tween.stop();
    });
    this.activeTweens = [];
  }
  
  setupKeyboardControls() {
    if (this.keyboardHandler) {
      window.removeEventListener('keydown', this.keyboardHandler);
    }
    
    this.keyboardHandler = (e) => {
      const animIndex = CONFIG.ANIMATION.KEY_MAPPING[e.keyCode];
      if (animIndex !== undefined && animIndex < this.animationActions.length) {
        this.playAnimation(animIndex, {
          syncMode: this.transitionSettings.syncMode,
          easing: this.transitionSettings.easing
        });
      } else if (e.keyCode >= 49 && e.keyCode <= 57) {
        console.warn(`⚠️  无对应动画！仅支持1-${this.animationActions.length}数字键`);
      }
    };
    
    window.addEventListener('keydown', this.keyboardHandler);
  }
  
  applyModelScale() {
    if (this.meshModel) {
      const scale = this.app.state.finalModelScale;
      this.meshModel.scale.setScalar(scale);
    }
  }
  
  updateAnimation() {
    if (this.mixer) {
      this.mixer.update(CONFIG.ANIMATION.DELTA_TIME);
    }
    
    TWEEN.update();
    
    if (this.animationState.isTransitioning) {
      const elapsed = (performance.now() - this.animationState.transitionStartTime) / 1000;
      this.animationState.transitionProgress = Math.min(elapsed / this.animationState.transitionDuration, 1);
      
      if (this.app.ui.updateTransitionProgress) {
        this.app.ui.updateTransitionProgress(this.animationState.transitionProgress);
      }
      
      if (this.animationState.transitionProgress >= 1) {
        this.animationState.isTransitioning = false;
        this.app.state.updateTransitionState(1, false);
      }
    }
  }
  
  disposeModel(model) {
    if (model) {
      Utils.disposeObject(model);
      this.app.sceneManager.scene.remove(model);
    }
  }
  
  dispose() {
    this.disposeModel(this.meshModel);
    this.disposeModel(this.animSkeletonModel);
    
    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer.uncacheRoot(this.meshModel);
    }
    
    this.stopAllTweens();
    
    if (this.keyboardHandler) {
      window.removeEventListener('keydown', this.keyboardHandler);
    }
    
    Object.values(this.materialCache).forEach(material => material.dispose());
  }
}

// =====================================================================
// 骨骼管理器
// =====================================================================
class SkeletonManager {
  constructor(app) {
    this.app = app;
    this.boneMarkers = [];
    this.skeletonGroup = new THREE.Group();
    this.skeletonGroup.scale.setScalar(1);
    
    this.app.sceneManager.scene.add(this.skeletonGroup);
  }
  
  createMarkers(model) {
    this.clearMarkers();
    
    const bones = [];
    model.traverse((node) => {
      if (node.isBone) bones.push(node);
    });
    
    bones.forEach(bone => {
      this.createBoneMarker(bone);
      
      if (bone.parent && bone.parent.isBone) {
        this.createBoneConnection(bone, bone.parent);
      }
    });
    
    this.updateVisibility();
    this.syncWithModel(model);
  }
  
  createBoneMarker(bone) {
    const geometry = new THREE.SphereGeometry(
      this.app.state.finalSphereRadius,
      CONFIG.PERFORMANCE.BONE_SPHERE_SEGMENTS,
      CONFIG.PERFORMANCE.BONE_SPHERE_SEGMENTS
    );
    
    const marker = new THREE.Mesh(geometry, this.app.modelManager.materialCache.sphere);
    marker.userData.bone = bone;
    marker.scale.setScalar(1);
    
    this.skeletonGroup.add(marker);
    this.boneMarkers.push(marker);
  }
  
  createBoneConnection(bone, parentBone) {
    // 获取骨骼位置
    const bonePos = bone.getWorldPosition(new THREE.Vector3());
    const parentPos = parentBone.getWorldPosition(new THREE.Vector3());
    
    // 计算两点之间的距离和方向
    const distance = bonePos.distanceTo(parentPos);
    const direction = new THREE.Vector3().subVectors(bonePos, parentPos).normalize();
    
    // 创建圆柱体几何体
    const radius = this.app.state.finalTubeRadius;
    const height = distance;
    const geometry = new THREE.CylinderGeometry(
      radius, 
      radius, 
      height, 
      CONFIG.PERFORMANCE.BONE_TUBE_SEGMENTS
    );
    
    // 创建圆柱体网格
    const cylinder = new THREE.Mesh(geometry, this.app.modelManager.materialCache.tube);
    
    // 设置位置（两点中间）
    const center = new THREE.Vector3().addVectors(parentPos, bonePos).multiplyScalar(0.5);
    cylinder.position.copy(center);
    
    // 旋转圆柱体使其对齐两点连线
    const up = new THREE.Vector3(0, 1, 0);
    cylinder.quaternion.setFromUnitVectors(up, direction);
    
    cylinder.userData = { 
      bone, 
      parentBone, 
      originalRadius: radius,
      originalHeight: height
    };
    
    this.skeletonGroup.add(cylinder);
    this.boneMarkers.push(cylinder);
  }
  
  updateMarkers() {
    this.boneMarkers.forEach((marker) => {
      const { bone, parentBone } = marker.userData;
      if (!bone) return;
      
      if (marker.isMesh && !parentBone) {
        // 球体标记：更新位置
        bone.getWorldPosition(marker.position);
      } else if (marker.isMesh && parentBone) {
        // 圆柱体连接线：更新位置和方向
        this.updateBoneConnection(marker, bone, parentBone);
      }
    });
  }
  
  updateBoneConnection(marker, bone, parentBone) {
    const bonePos = bone.getWorldPosition(new THREE.Vector3());
    const parentPos = parentBone.getWorldPosition(new THREE.Vector3());
    
    // 计算新的距离和方向
    const distance = bonePos.distanceTo(parentPos);
    const direction = new THREE.Vector3().subVectors(bonePos, parentPos).normalize();
    
    // 更新圆柱体的位置
    const center = new THREE.Vector3().addVectors(parentPos, bonePos).multiplyScalar(0.5);
    marker.position.copy(center);
    
    // 更新圆柱体的旋转
    const up = new THREE.Vector3(0, 1, 0);
    marker.quaternion.setFromUnitVectors(up, direction);
    
    // 更新存储的高度
    marker.userData.originalHeight = distance;
  }
  
  updateSizes() {
    this.boneMarkers.forEach((marker) => {
      const { parentBone, originalHeight } = marker.userData;
      
      if (marker.isMesh && !parentBone) {
        // 更新球体大小
        marker.geometry.dispose();
        marker.geometry = new THREE.SphereGeometry(
          this.app.state.finalSphereRadius,
          CONFIG.PERFORMANCE.BONE_SPHERE_SEGMENTS,
          CONFIG.PERFORMANCE.BONE_SPHERE_SEGMENTS
        );
      } else if (marker.isMesh && parentBone && originalHeight) {
        // 更新圆柱体粗细
        const newRadius = this.app.state.finalTubeRadius;
        marker.geometry.dispose();
        marker.geometry = new THREE.CylinderGeometry(
          newRadius, 
          newRadius, 
          originalHeight, 
          CONFIG.PERFORMANCE.BONE_TUBE_SEGMENTS
        );
        marker.userData.originalRadius = newRadius;
      }
    });
  }
  
  updateTubeThickness() {
    const newRadius = this.app.state.finalTubeRadius;
    
    this.boneMarkers.forEach((marker) => {
      const { parentBone, originalHeight } = marker.userData;
      
      // 只处理圆柱体（连接线）
      if (marker.isMesh && parentBone && originalHeight) {
        // 重新创建几何体
        marker.geometry.dispose();
        marker.geometry = new THREE.CylinderGeometry(
          newRadius, 
          newRadius, 
          originalHeight, 
          CONFIG.PERFORMANCE.BONE_TUBE_SEGMENTS
        );
        
        // 更新存储的半径
        marker.userData.originalRadius = newRadius;
      }
    });
  }
  
  clearMarkers() {
    this.boneMarkers.forEach(marker => {
      Utils.disposeObject(marker);
      this.skeletonGroup.remove(marker);
    });
    this.boneMarkers = [];
  }
  
  updateVisibility() {
    this.skeletonGroup.visible = this.app.state.showSkeleton;
  }
  
  syncWithModel(model) {
    this.skeletonGroup.position.copy(model.position);
    this.skeletonGroup.scale.setScalar(1);
  }
  
  dispose() {
    this.clearMarkers();
    this.app.sceneManager.scene.remove(this.skeletonGroup);
  }
}

// =====================================================================
// 主应用类
// =====================================================================
class ThreeJSApp {
  constructor() {
    this.state = new AppState();
    this.sceneManager = new SceneManager();
    this.modelManager = new ModelManager(this);
    this.skeletonManager = new SkeletonManager(this);
    this.ui = new UIManager(this);
    
    this.initialize();
  }
  
  async initialize() {
    try {
      await this.modelManager.initialize();
      this.startAnimationLoop();
    } catch (error) {
      console.error('应用初始化失败:', error);
    }
  }
  
  startAnimationLoop() {
    const animate = () => {
      requestAnimationFrame(animate);
      
      this.sceneManager.controls.update();
      this.skeletonManager.updateMarkers();
      this.modelManager.updateAnimation();
      this.sceneManager.render();
    };
    
    animate();
  }
  
  // ==================== 公共API方法 ====================
  
  toggleMesh(show) {
    this.state.showMesh = show;
    if (this.modelManager.meshModel && this.state.hasMesh) {
      this.modelManager.meshModel.visible = show;
    }
  }
  
  toggleSkeleton(show) {
    this.state.showSkeleton = show;
    this.skeletonManager.updateVisibility();
  }
  
  async switchSkeletonFile(filename) {
    try {
      await this.modelManager.loadSkeleton(filename);
      console.log(`✅ 骨骼文件切换成功: ${filename}`);
    } catch (error) {
      console.error(`❌ 骨骼文件切换失败: ${filename}`, error);
      alert(`加载骨骼文件失败: ${filename}\n请检查文件是否存在或路径是否正确。`);
    }
  }
  
  async switchMeshFile(filename) {
    try {
      await this.modelManager.loadMesh(filename);
      console.log(`✅ Mesh文件切换成功: ${filename}`);
    } catch (error) {
      console.error(`❌ Mesh文件切换失败: ${filename}`, error);
      alert(`加载Mesh文件失败: ${filename}\n请检查文件是否存在或路径是否正确。`);
    }
  }
  
  setScaleMultiplier(multiplier) {
    this.state.modelScaleMultiplier = multiplier;
    this.modelManager.applyModelScale();
    this.skeletonManager.updateSizes();
  }
  
  setSphereMultiplier(multiplier) {
    this.state.sphereSizeMultiplier = multiplier;
    this.skeletonManager.updateSizes();
  }
  
  setTubeMultiplier(multiplier) {
    this.state.tubeSizeMultiplier = multiplier;
    this.skeletonManager.updateTubeThickness();
  }
  
  playAnimation(index) {
    this.modelManager.playAnimation(index);
  }
  
  get scene() {
    return this.sceneManager.scene;
  }
  
  dispose() {
    this.modelManager.dispose();
    this.skeletonManager.dispose();
    this.sceneManager.dispose();
  }
}

// =====================================================================
// 应用启动
// =====================================================================

if (!window.threeJSApp) {
  window.threeJSApp = new ThreeJSApp();
}

export default window.threeJSApp;