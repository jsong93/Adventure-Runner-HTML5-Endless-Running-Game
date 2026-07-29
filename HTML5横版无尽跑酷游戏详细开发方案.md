# HTML5横版无尽跑酷游戏详细开发方案

## 一、项目概述

### 1.1 项目名称

暂定英文名称：

**Adventure Runner – HTML5 Endless Running Game**

中文开发代号：

**无尽跑酷游戏框架**

### 1.2 项目定位

开发一款基于HTML5的横版无尽跑酷游戏，并将其封装成可在CodeCanyon销售的完整源码产品。

产品不是简单的“角色跳跃Demo”，而是一套买家能够快速换皮、调整玩法并重新发布的跑酷游戏模板，包含：

- 完整HTML5游戏；
- TypeScript源代码；
- JSON配置系统；
- 多角色和角色商店；
- 地图块生成系统；
- 金币、任务和道具系统；
- 键盘与移动端触控；
- 多语言；
- 本地存档；
- 广告接口适配层；
- 英文使用文档；
- 可选Vue地图配置编辑器。

### 1.3 目标用户

主要购买者包括：

- HTML5游戏门户运营者；
- Android和iOS换皮开发者；
- 广告游戏开发者；
- 教育和儿童游戏开发者；
- 小型游戏工作室；
- 需要购买基础框架的独立开发者。

### 1.4 产品目标

第一阶段目标是做出一款稳定、完整、可试玩的游戏。

第二阶段目标是将游戏代码、配置、美术资源和文档整理成CodeCanyon可提交商品。

第三阶段是在同一框架基础上制作多个主题版本，例如：

- Ninja Runner；
- Jungle Runner；
- Robot Runner；
- Zombie Escape；
- Christmas Runner；
- Animal Runner。

------

# 二、产品版本规划

## 2.1 MVP基础版

MVP只验证核心玩法，暂时不做商店、任务和编辑器。

包含：

1. 角色自动奔跑；
2. 单次跳跃；
3. 二段跳；
4. 下滑动作；
5. 地面循环；
6. 三层背景视差；
7. 障碍物生成；
8. 金币收集；
9. 碰撞结束；
10. 距离和分数；
11. 最高分保存；
12. 键盘和手机触控；
13. 暂停与重新开始。

MVP完成后，应达到“连续玩10分钟不出现明显问题”的标准。

## 2.2 CodeCanyon商业版V1.0

在MVP基础上增加：

- 5个可解锁角色；
- 3个场景主题；
- 15～20个地图块；
- 10种障碍物；
- 3种敌人；
- 3种道具；
- 角色商店；
- 每日奖励；
- 任务系统；
- 成就系统；
- 本地存档；
- 多语言；
- 声音系统；
- 难度配置；
- 地图块配置；
- 广告接口；
- 英文HTML文档；
- 在线试玩；
- CodeCanyon商品宣传素材。

## 2.3 增强版V1.5

后续更新内容：

- Vue地图块编辑器；
- 角色属性配置器；
- PWA离线支持；
- Android封装教程；
- 排行榜接口示例；
- 每日挑战；
- 存档导入导出；
- 新主题和新角色。

------

# 三、技术选型

## 3.1 核心技术栈

| 模块         | 技术                  |
| ------------ | --------------------- |
| 游戏引擎     | Phaser 4.2.1          |
| 编程语言     | TypeScript            |
| 构建工具     | Vite                  |
| 物理系统     | Phaser Arcade Physics |
| 数据配置     | JSON                  |
| 本地存档     | LocalStorage          |
| 音频         | Phaser Sound Manager  |
| 编辑器       | Vue 3＋TypeScript     |
| 代码质量     | ESLint＋Prettier      |
| 单元测试     | Vitest                |
| 浏览器自动化 | Playwright            |
| 版本管理     | Git                   |

截至2026年7月29日，Phaser当前稳定版本为4.2.1，发布于2026年7月9日；官方提供npm安装方式以及带Vite、TypeScript和常见前端框架的项目创建工具。

### 3.2 为什么使用Arcade Physics

横版跑酷主要需要：

- 重力；
- 速度；
- 平台碰撞；
- 障碍物重叠检测；
- 矩形或圆形碰撞体；
- 静态地面。

这些需求不需要复杂刚体、关节和旋转碰撞，因此优先使用Arcade Physics。Phaser官方将Arcade Physics定位为快速、适合街机玩法的物理系统；需要复杂堆叠或高稳定性刚体模拟时，才更适合考虑Matter.js。

------

# 四、总体架构

采用“场景＋实体＋系统＋服务＋配置”的结构。

```text
游戏场景层
    ↓
玩法系统层
    ↓
角色与游戏实体层
    ↓
公共服务层
    ↓
JSON配置和本地存档
```

## 4.1 场景层

负责页面生命周期和场景切换：

```text
BootScene
    ↓
PreloadScene
    ↓
MenuScene
    ↓
GameScene
    ↓
ResultScene
```

附加场景：

```text
ShopScene
CharacterScene
MissionScene
SettingsScene
UIScene
```

Phaser中的Scene是基本组织单元，每个Scene拥有自己的显示列表、更新循环、摄像机、输入和资源加载能力，也支持同时运行游戏场景与UI覆盖场景。

## 4.2 实体层

实体代表游戏中的具体对象：

- Runner；
- Ground；
- Platform；
- Obstacle；
- Enemy；
- Coin；
- PowerUp；
- Projectile；
- Decoration。

## 4.3 系统层

系统负责独立的玩法逻辑：

- InputSystem；
- RunnerController；
- ChunkGenerator；
- WorldScroller；
- SpawnSystem；
- DifficultySystem；
- CollisionSystem；
- ScoreSystem；
- MissionSystem；
- AchievementSystem；
- ObjectPool。

## 4.4 服务层

服务负责与玩法相对独立的公共能力：

- SaveService；
- AudioService；
- LanguageService；
- ConfigService；
- AdsService；
- AnalyticsAdapter；
- EventBus；
- RandomService。

## 4.5 通信方式

模块之间尽量通过事件通信，避免互相直接调用。

例如：

```text
金币碰撞
    ↓
发出 COIN_COLLECTED 事件
    ↓
ScoreSystem增加金币
    ↓
MissionSystem更新任务
    ↓
UIScene刷新金币数字
    ↓
AudioService播放音效
```

Phaser内部大量功能基于事件发送器，事件适合用于降低场景、系统和对象之间的直接依赖。

------

# 五、项目目录结构

```text
adventure-runner/
├── game/
│   ├── src/
│   │   ├── main.ts
│   │   ├── game-config.ts
│   │   │
│   │   ├── scenes/
│   │   │   ├── BootScene.ts
│   │   │   ├── PreloadScene.ts
│   │   │   ├── MenuScene.ts
│   │   │   ├── GameScene.ts
│   │   │   ├── UIScene.ts
│   │   │   ├── ResultScene.ts
│   │   │   ├── ShopScene.ts
│   │   │   ├── MissionScene.ts
│   │   │   └── SettingsScene.ts
│   │   │
│   │   ├── entities/
│   │   │   ├── Runner.ts
│   │   │   ├── Obstacle.ts
│   │   │   ├── Enemy.ts
│   │   │   ├── Coin.ts
│   │   │   ├── PowerUp.ts
│   │   │   └── GroundSegment.ts
│   │   │
│   │   ├── systems/
│   │   │   ├── InputSystem.ts
│   │   │   ├── RunnerController.ts
│   │   │   ├── ChunkGenerator.ts
│   │   │   ├── WorldScroller.ts
│   │   │   ├── DifficultySystem.ts
│   │   │   ├── CollisionSystem.ts
│   │   │   ├── ScoreSystem.ts
│   │   │   ├── MissionSystem.ts
│   │   │   ├── AchievementSystem.ts
│   │   │   └── ObjectPool.ts
│   │   │
│   │   ├── services/
│   │   │   ├── EventBus.ts
│   │   │   ├── ConfigService.ts
│   │   │   ├── SaveService.ts
│   │   │   ├── AudioService.ts
│   │   │   ├── LanguageService.ts
│   │   │   ├── AdsService.ts
│   │   │   └── RandomService.ts
│   │   │
│   │   ├── ui/
│   │   │   ├── Button.ts
│   │   │   ├── ProgressBar.ts
│   │   │   ├── CoinCounter.ts
│   │   │   ├── MissionCard.ts
│   │   │   └── Modal.ts
│   │   │
│   │   ├── types/
│   │   │   ├── GameConfig.ts
│   │   │   ├── CharacterConfig.ts
│   │   │   ├── ChunkConfig.ts
│   │   │   ├── SaveData.ts
│   │   │   └── Events.ts
│   │   │
│   │   └── utils/
│   │       ├── MathUtils.ts
│   │       ├── DeviceUtils.ts
│   │       ├── ValidationUtils.ts
│   │       └── DebugUtils.ts
│   │
│   ├── public/
│   │   ├── assets/
│   │   │   ├── characters/
│   │   │   ├── backgrounds/
│   │   │   ├── obstacles/
│   │   │   ├── enemies/
│   │   │   ├── coins/
│   │   │   ├── powerups/
│   │   │   ├── ui/
│   │   │   ├── audio/
│   │   │   └── fonts/
│   │   │
│   │   └── config/
│   │       ├── game.json
│   │       ├── characters.json
│   │       ├── difficulty.json
│   │       ├── missions.json
│   │       ├── achievements.json
│   │       ├── chunks/
│   │       └── languages/
│   │
│   ├── tests/
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── editor/
├── documentation/
├── preview-assets/
├── licenses/
├── changelog.txt
└── readme.txt
```

------

# 六、游戏核心规则

## 6.1 基础玩法

角色位于屏幕左侧约25%～35%的位置，不断向前奔跑。

游戏世界向左滚动，玩家控制：

- 跳跃；
- 二段跳；
- 下滑；
- 快速下落；
- 可选攻击或冲刺。

玩家需要躲避障碍和敌人，收集金币和道具。碰撞后根据护盾和生命值决定受伤或结束。

## 6.2 计分规则

建议分数由三部分组成：

```text
总分 = 距离分＋金币分＋特殊动作分
```

示例：

```text
每前进1米：1分
每枚金币：10分
连续躲避障碍：20分
击败敌人：50分
完成任务：额外奖励
```

## 6.3 难度曲线

难度不能只依靠不断加速。

同时调整：

- 世界滚动速度；
- 障碍组合复杂度；
- 地图块间距；
- 敌人出现概率；
- 高级地图块权重；
- 道具出现概率；
- 金币路线难度。

建议速度设置上限，避免后期完全无法操作。

------

# 七、角色控制系统

## 7.1 角色状态机

角色状态：

```ts
enum RunnerState {
  IDLE,
  RUNNING,
  JUMPING,
  DOUBLE_JUMPING,
  FALLING,
  SLIDING,
  ATTACKING,
  HURT,
  INVINCIBLE,
  DEAD
}
```

状态切换示例：

```text
RUNNING → JUMPING
JUMPING → DOUBLE_JUMPING
JUMPING → FALLING
FALLING → RUNNING
RUNNING → SLIDING
任意可受伤状态 → HURT
HURT → INVINCIBLE
任意状态 → DEAD
```

状态机需要统一控制：

- 动画；
- 碰撞体尺寸；
- 输入权限；
- 移动速度；
- 无敌状态；
- 音效。

## 7.2 跳跃手感

必须实现：

### 土狼时间

角色离开地面后的约80～120毫秒内仍允许起跳。

### 跳跃缓存

玩家落地前约100毫秒按下跳跃，角色落地后立即执行跳跃。

### 可变跳跃高度

短按产生低跳，长按产生高跳。

实现方式：

```text
按下跳跃：设置完整向上速度
提前松开：降低当前向上速度
```

### 二段跳

第一次跳跃离地后允许再次跳跃，但落地后才恢复二段跳次数。

## 7.3 下滑

下滑时应：

- 播放slide动画；
- 降低角色碰撞体高度；
- 保持脚底位置不变；
- 在指定时间后恢复；
- 避免在空中触发普通下滑。

## 7.4 受伤机制

建议提供两种模式，通过配置切换：

```json
{
  "damageMode": "instant_death"
}
```

或者：

```json
{
  "damageMode": "health",
  "maxHealth": 3,
  "invincibleDuration": 1800
}
```

------

# 八、输入系统

## 8.1 键盘操作

```text
Space / W / ↑：跳跃
S / ↓：下滑
X / J：攻击
Esc / P：暂停
```

## 8.2 移动端操作

```text
点击：跳跃
再次点击：二段跳
向下滑动：下滑
向右滑动：攻击或冲刺
```

## 8.3 输入抽象

键盘、鼠标和触摸输入统一转换为游戏动作：

```ts
type GameAction =
  | "jump"
  | "slide"
  | "attack"
  | "pause";
```

实体不直接监听键盘。

```text
浏览器输入
    ↓
InputSystem
    ↓
游戏动作事件
    ↓
RunnerController
```

Phaser输入系统可以统一处理浏览器层面的鼠标、触摸和键盘事件，并将其传递给各Scene的输入插件。

------

# 九、地图块生成系统

## 9.1 为什么使用地图块

不能完全随机生成单个障碍。

完全随机容易出现：

- 障碍距离过近；
- 无法通过的组合；
- 高障碍和低障碍重叠；
- 跳跃落点没有地面；
- 连续敌人没有反应时间。

因此采用预制地图块Chunk。

## 9.2 地图块类型

```text
安全块
金币块
低障碍块
高障碍块
连续跳跃块
下滑块
敌人块
道具块
奖励块
高难度组合块
```

## 9.3 地图块数据结构

```json
{
  "id": "jungle_chunk_006",
  "theme": "jungle",
  "width": 1600,
  "difficulty": 2,
  "minDistance": 1000,
  "weight": 10,
  "entryType": "ground",
  "exitType": "ground",
  "objects": [
    {
      "type": "obstacle",
      "key": "wood_box",
      "x": 480,
      "y": 620
    },
    {
      "type": "coin_line",
      "x": 680,
      "y": 480,
      "count": 6,
      "spacing": 70
    },
    {
      "type": "powerup",
      "key": "magnet",
      "x": 1250,
      "y": 520
    }
  ]
}
```

## 9.4 选择算法

筛选步骤：

1. 根据当前距离过滤`minDistance`；
2. 根据当前难度过滤`difficulty`；
3. 检查上一地图块出口与当前入口是否兼容；
4. 排除最近重复出现的地图块；
5. 根据`weight`进行加权随机；
6. 生成地图块对象；
7. 将离开屏幕的对象归还对象池。

## 9.5 可重复随机

建议提供随机种子：

```json
{
  "randomSeed": null
}
```

普通游戏使用随机种子；调试时固定种子，能够复现相同地图顺序，便于排查无法通过的组合。

------

# 十、对象池系统

以下对象必须使用对象池：

- 金币；
- 障碍物；
- 敌人；
- 子弹；
- 道具；
- 粒子效果；
- 地面块；
- 背景装饰。

生命周期：

```text
从对象池获取
    ↓
设置坐标和配置
    ↓
启用显示和物理
    ↓
参与游戏
    ↓
离开屏幕
    ↓
关闭显示和物理
    ↓
归还对象池
```

对象池接口：

```ts
interface Poolable {
  activate(config: unknown): void;
  deactivate(): void;
  reset(): void;
}
```

禁止在游戏过程中大量调用：

```ts
new Obstacle(...)
obstacle.destroy()
```

应预创建并复用对象，减少垃圾回收造成的掉帧。

------

# 十一、世界滚动和背景系统

## 11.1 世界坐标方案

推荐保持角色X坐标基本不变，移动世界对象：

```text
角色：主要处理Y方向跳跃
世界：持续向左移动
```

优点：

- 无需维护无限摄像机坐标；
- 更容易回收离屏对象；
- 背景循环简单；
- 距离计算清晰；
- 适合无尽模式。

## 11.2 背景视差

至少四层：

| 图层     | 相对速度 |
| -------- | -------- |
| 天空     | 0.05     |
| 远景山脉 | 0.15     |
| 中景树林 | 0.35     |
| 近景灌木 | 0.65     |
| 地面     | 1.00     |

不同主题共用同一套图层接口，只替换资源和配置。

------

# 十二、障碍物与敌人

## 12.1 障碍物分类

### 低障碍

需要跳跃：

- 木箱；
- 石头；
- 树桩；
- 尖刺；
- 小沟。

### 高障碍

需要下滑：

- 横杆；
- 低矮树枝；
- 洞穴顶部；
- 悬挂标志。

### 组合障碍

需要连续操作：

- 跳跃后立即下滑；
- 二段跳平台；
- 连续矮障碍；
- 移动障碍；
- 落石。

## 12.2 敌人类型

第一版设置三种：

1. 地面巡逻敌人；
2. 空中飞行敌人；
3. 发射远程攻击的敌人。

敌人配置：

```json
{
  "id": "jungle_bee",
  "type": "flying",
  "speed": 120,
  "score": 50,
  "damage": 1,
  "animation": "bee_fly",
  "hitbox": {
    "width": 48,
    "height": 36
  }
}
```

------

# 十三、道具系统

第一版提供三种道具。

## 13.1 护盾

- 抵挡一次碰撞；
- 持续5～8秒；
- 有明显视觉效果；
- 结束前闪烁提示。

## 13.2 金币磁铁

- 自动吸附一定范围内的金币；
- 持续8～12秒；
- 金币使用Tween飞向角色。

## 13.3 双倍金币

- 收集金币数量翻倍；
- 持续10～15秒；
- HUD显示剩余时间。

道具统一接口：

```ts
interface PowerUpEffect {
  id: string;
  duration: number;
  activate(): void;
  update(delta: number): void;
  deactivate(): void;
}
```

------

# 十四、角色和商店系统

## 14.1 角色配置

```json
{
  "id": "runner_ninja",
  "nameKey": "character.ninja",
  "sprite": "runner_ninja",
  "price": 1500,
  "defaultUnlocked": false,
  "ability": {
    "type": "magnet_bonus",
    "value": 0.2
  },
  "animations": {
    "run": {
      "start": 0,
      "end": 7,
      "frameRate": 12
    },
    "jump": {
      "start": 8,
      "end": 11,
      "frameRate": 10
    },
    "slide": {
      "start": 12,
      "end": 15,
      "frameRate": 12
    }
  }
}
```

## 14.2 角色能力

角色能力只提供轻微差异：

- 磁铁持续时间增加；
- 初始护盾；
- 金币奖励增加；
- 复活一次；
- 道具出现概率提高。

避免角色属性差异过大，降低平衡和换皮难度。

## 14.3 商店流程

```text
选择角色
    ↓
已解锁：直接使用
未解锁且金币足够：确认购买
未解锁且金币不足：提示金币不足
```

------

# 十五、任务和成就系统

## 15.1 每日任务

每天随机选择3个任务：

- 奔跑指定距离；
- 收集指定金币；
- 跳跃指定次数；
- 使用指定道具；
- 躲避指定数量障碍；
- 使用某角色完成一局；
- 获得指定分数。

配置示例：

```json
{
  "id": "daily_collect_100",
  "type": "collect_coin",
  "target": 100,
  "reward": {
    "coins": 200
  }
}
```

## 15.2 成就

长期累计：

- 总距离达到10公里；
- 累计收集10000金币；
- 解锁全部角色；
- 单局超过5000分；
- 连续完成10次任务。

## 15.3 事件驱动更新

MissionSystem监听：

```text
COIN_COLLECTED
DISTANCE_CHANGED
PLAYER_JUMPED
OBSTACLE_PASSED
POWERUP_USED
ENEMY_DEFEATED
GAME_OVER
```

这样任务代码不依赖具体游戏实体。

------

# 十六、本地存档

## 16.1 存档内容

```ts
interface SaveData {
  version: number;
  coins: number;
  highScore: number;
  bestDistance: number;
  selectedCharacter: string;
  unlockedCharacters: string[];
  missions: MissionProgress[];
  achievements: AchievementProgress[];
  settings: {
    musicEnabled: boolean;
    soundEnabled: boolean;
    language: string;
  };
  statistics: {
    totalRuns: number;
    totalDistance: number;
    totalCoins: number;
    totalJumps: number;
  };
}
```

## 16.2 存档版本迁移

存档必须包含版本号。

```text
V1存档
    ↓
游戏升级
    ↓
SaveMigration
    ↓
转换为V2存档
```

避免更新后买家或玩家原有记录无法读取。

## 16.3 数据校验

读取存档时检查：

- JSON是否有效；
- 字段是否存在；
- 数值是否为负数；
- 角色ID是否有效；
- 存档版本是否支持。

损坏时恢复默认值，不允许游戏启动失败。

------

# 十七、多语言

语言文件示例：

```json
{
  "menu.play": "Play",
  "menu.shop": "Characters",
  "menu.missions": "Missions",
  "result.score": "Score",
  "result.best": "Best",
  "button.retry": "Retry"
}
```

第一版提供：

- English；
- Spanish示例语言包。

买家可复制语言JSON新增其他语言。

不要将可见文本直接写在Scene代码里。

------

# 十八、音频系统

音频分类：

- 背景音乐；
- UI点击；
- 跳跃；
- 金币；
- 碰撞；
- 道具；
- 任务完成；
- 游戏结束。

AudioService负责：

- 音乐开关；
- 音效开关；
- 音量；
- 场景音乐切换；
- 避免重复播放；
- 浏览器首次交互后解锁音频。

------

# 十九、广告接口设计

源码中不直接绑定某一家广告平台，而是提供适配接口：

```ts
interface AdsAdapter {
  showInterstitial(): Promise<void>;
  showRewarded(): Promise<boolean>;
  showBanner(): void;
  hideBanner(): void;
}
```

默认实现：

```ts
class MockAdsAdapter implements AdsAdapter
```

默认版本不加载真实广告，只输出日志或显示测试窗口。

可预留触发位置：

- 游戏结束后；
- 免费复活；
- 双倍结算奖励；
- 免费领取金币。

这样买家可以接入自己的广告平台，而不会让源码依赖特定SDK。

------

# 二十、Vue地图编辑器

编辑器作为增强功能独立运行，不与游戏主体强耦合。

## 20.1 功能

- 新建地图块；
- 设置地图块宽度；
- 拖拽放置障碍物；
- 放置金币路线；
- 放置敌人；
- 放置道具；
- 设置出现距离；
- 设置难度级别；
- 设置随机权重；
- 检查入口和出口；
- 导入JSON；
- 导出JSON；
- 启动游戏预览。

## 20.2 编辑器布局

```text
左侧：资源库
中间：地图画布
右侧：属性面板
顶部：导入、导出、保存、预览
底部：校验结果
```

## 20.3 数据校验

导出前检查：

- 对象是否超出地图边界；
- 障碍物是否重叠；
- 是否存在无法通过的组合；
- ID是否重复；
- 资源Key是否存在；
- 地图块宽度是否合法；
- 入口和出口是否兼容。

编辑器建议在游戏V1.0稳定后再开发，避免拖慢核心玩法。

------

# 二十一、美术资源规范

## 21.1 游戏分辨率

设计基准：

```text
1280 × 720
```

适配策略：

- 保持16:9；
- 桌面端居中；
- 移动端按宽高比例缩放；
- 安全区域内放置按钮；
- 超宽屏使用背景扩展，不拉伸核心画面。

## 21.2 角色动画

每个角色至少包含：

- Idle；
- Run；
- Jump；
- Fall；
- Slide；
- Hurt；
- Dead。

推荐每帧大小：

```text
128 × 128
```

或者：

```text
256 × 256
```

所有角色尽量保持相同Sprite Sheet布局，方便换皮。

## 21.3 素材许可

只能使用：

- 自制素材；
- 明确允许商业再分发的素材；
- CC0素材；
- 已购买并允许随源码再分发的素材。

不能直接使用：

- 任天堂、迪士尼等角色；
- 明星形象；
- 真实汽车品牌；
- 未授权字体；
- 只允许在成品中使用但不允许随源码分发的素材。

------

# 二十二、性能目标

## 22.1 性能指标

商业版建议达到：

| 指标         | 目标                     |
| ------------ | ------------------------ |
| 桌面端帧率   | 接近60 FPS               |
| 中档手机帧率 | 不低于50 FPS             |
| 首屏核心资源 | 尽量控制在10MB以内       |
| 游戏运行内存 | 尽量低于150MB            |
| 同屏活动物体 | 建议少于150个            |
| 单局连续运行 | 30分钟无明显内存增长     |
| 场景重启     | 不重复注册事件           |
| 游戏恢复     | 切后台后可正常暂停与继续 |

以上属于项目验收目标，不是平台强制指标。

## 22.2 优化措施

- 使用Texture Atlas；
- 使用对象池；
- 压缩PNG和音频；
- 避免每帧创建对象和数组；
- 缓存重复计算结果；
- 离屏对象及时停用；
- 减少复杂粒子数量；
- 限制同时播放音效数量；
- 使用简单碰撞体；
- 不在update中频繁读取JSON；
- Scene关闭时移除事件监听器。

------

# 二十三、测试方案

## 23.1 功能测试

测试以下功能：

- 单次跳跃；
- 二段跳；
- 土狼时间；
- 跳跃缓存；
- 下滑碰撞体；
- 障碍碰撞；
- 护盾抵挡；
- 金币磁铁；
- 双倍金币；
- 商店购买；
- 角色切换；
- 任务进度；
- 成就解锁；
- 存档读取；
- 多语言切换；
- 音乐和音效设置；
- 暂停与恢复；
- 游戏重新开始。

## 23.2 地图测试

每个地图块至少测试：

- 普通速度可通过；
- 最高速度可通过；
- 单跳是否可通过；
- 是否必须二段跳；
- 是否出现碰撞体重叠；
- 前后地图块连接是否合理；
- 移动端是否有足够反应时间。

## 23.3 浏览器测试

至少测试：

- Chrome；
- Edge；
- Firefox；
- Safari；
- Android Chrome；
- iPhone Safari。

## 23.4 分辨率测试

至少测试：

```text
1920×1080
1366×768
1280×720
1024×768
844×390
390×844
360×800
```

## 23.5 自动化测试

适合单元测试的模块：

- 难度计算；
- 加权随机；
- 任务进度；
- 存档迁移；
- 配置校验；
- 分数计算；
- 角色购买判断。

Playwright测试：

- 页面是否启动；
- 是否进入菜单；
- 是否能够开始游戏；
- 暂停按钮是否工作；
- 本地存档是否生成；
- 重新加载后设置是否保留。

------

# 二十四、开发计划

以下工期按一名熟悉JavaScript和TypeScript的个人开发者、业余投入每周20～25小时估算。

## 第1周：工程骨架

完成：

- 创建Phaser＋TypeScript＋Vite项目；
- 配置ESLint和Prettier；
- 建立Scene结构；
- 建立EventBus；
- 完成资源加载页；
- 完成主菜单；
- 建立基础配置文件。

交付结果：

```text
项目可启动
主菜单可进入GameScene
资源加载有进度显示
```

## 第2周：角色和基础玩法

完成：

- Runner实体；
- 角色状态机；
- 自动奔跑；
- 跳跃；
- 二段跳；
- 下滑；
- 土狼时间；
- 跳跃缓存；
- 地面碰撞。

交付结果：

```text
角色操作手感基本完成
```

## 第3周：世界和地图块

完成：

- 地面循环；
- 多层视差背景；
- ChunkGenerator；
- 5～8个基础地图块；
- 对象池；
- 离屏回收；
- 距离计算。

交付结果：

```text
可以持续生成地图并无尽奔跑
```

## 第4周：障碍、金币和游戏结束

完成：

- 障碍物；
- 金币；
- 碰撞系统；
- 分数系统；
- 游戏结束；
- 结算页面；
- 最高分存档；
- 键盘和触摸输入。

至此完成MVP。

## 第5周：敌人和道具

完成：

- 三类敌人；
- 护盾；
- 磁铁；
- 双倍金币；
- 粒子和反馈效果；
- 难度系统；
- 新增地图块。

## 第6周：角色和商店

完成：

- 5个角色配置；
- 角色选择；
- 商店购买；
- 金币余额；
- 角色能力；
- 存档版本管理。

## 第7周：任务、成就和设置

完成：

- 每日任务；
- 成就；
- 统计数据；
- 音频设置；
- 多语言；
- 暂停页面；
- 每日奖励。

## 第8周：商品化和优化

完成：

- 配置项整理；
- 注释和代码清理；
- 性能优化；
- 浏览器适配；
- 移动端适配；
- 单元测试；
- 自动化测试；
- Bug修复。

## 第9周：文档和商品页面

完成：

- 英文HTML文档；
- 安装说明；
- 换皮说明；
- 配置说明；
- Android封装说明；
- 在线试玩；
- 封面和预览图片；
- 演示视频；
- 商品描述。

## 第10周：可选地图编辑器

完成Vue编辑器第一版：

- 地图块画布；
- 拖拽对象；
- 属性编辑；
- JSON导入导出；
- 配置校验；
- 游戏预览。

预计总工期：

- MVP：约4周；
- CodeCanyon V1.0：约8～9周；
- 带编辑器版本：约10～12周。

------

# 二十五、验收标准

## 25.1 MVP验收

满足以下条件即可进入商品化阶段：

- 游戏能够开始、暂停、结束和重开；
- 跑、跳、二段跳、下滑全部正常；
- 至少8个地图块；
- 至少5种障碍物；
- 金币能够收集；
- 分数和最高分正常；
- 电脑和手机均可操作；
- 连续运行10分钟不崩溃；
- 不出现明显无法通过的地图。

## 25.2 商业版验收

- 5个角色；
- 3个主题；
- 15个以上地图块；
- 10种障碍物；
- 3种敌人；
- 3种道具；
- 商店和任务完整；
- 存档可靠；
- 多语言可配置；
- 所有关键数值能够通过JSON修改；
- 生产构建无错误；
- 文档完整；
- 所有素材具有商业再分发许可；
- Chrome、Edge、Firefox和Safari测试通过；
- 移动端横屏操作通过。

------

# 二十六、CodeCanyon交付包

最终ZIP建议包含：

```text
adventure-runner-package/
├── game-ready-to-upload/
│   ├── index.html
│   └── assets/
│
├── source-code/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── editor/
│   └── Vue地图编辑器
│
├── documentation/
│   └── index.html
│
├── third-party-licenses/
│   └── licenses.txt
│
├── changelog.txt
└── readme.txt
```

CodeCanyon代码商品需要附带基础文档，帮助买家安装、使用和修改商品。

## 文档目录

```text
1. Introduction
2. Requirements
3. Installation
4. Project Structure
5. Development Commands
6. Production Build
7. Replace Game Logo
8. Replace Characters
9. Replace Backgrounds
10. Add Obstacles
11. Create Map Chunks
12. Configure Difficulty
13. Configure Characters
14. Configure Missions
15. Add Languages
16. Configure Audio
17. Ads Adapter
18. Local Storage
19. Android Packaging
20. Frequently Asked Questions
21. Credits and Licenses
22. Support
```

------

# 二十七、商品宣传材料

需要准备：

- 1张主封面；
- 5～8张功能预览图；
- 1个在线试玩地址；
- 30～60秒演示视频；
- 功能清单；
- 技术要求；
- 更新日志；
- 英文商品描述。

Envato目前要求封面保持3:2比例，推荐尺寸为2340×1560，最低1170×780，最大20MB；平台还建议提供至少3张预览图，并强烈建议代码类商品提供可正常运行的在线演示。

宣传图建议分别展示：

1. 实际游戏画面；
2. 多角色；
3. 三个主题；
4. 任务和成就；
5. 三种道具；
6. 手机触控；
7. JSON配置；
8. 地图编辑器。

------

# 二十八、定价建议

## 不含地图编辑器

```text
Regular License：$19～29
Extended License：$69～99
```

## 包含地图编辑器

```text
Regular License：$29～49
Extended License：$99～149
```

第一版建议以`$25`左右首发，积累销量和评价后再提高价格。

------

# 二十九、主要风险

| 风险                    | 解决方案                        |
| ----------------------- | ------------------------------- |
| 美术资源质量低          | 统一角色和场景风格，避免拼凑    |
| 地图随机后无法通过      | 使用预制地图块和兼容性校验      |
| 手机端掉帧              | 对象池、Texture Atlas、减少粒子 |
| 功能过多导致延期        | 先完成四周MVP，再做商业功能     |
| 买家修改困难            | 所有常用参数集中到JSON          |
| 售后问题多              | 提供完整英文文档和示例配置      |
| 素材版权不清            | 只使用明确允许再分发的素材      |
| 不同浏览器音频异常      | 首次用户交互后再启动音频        |
| Scene重复启动后事件叠加 | shutdown时统一注销监听器        |
| 存档升级后损坏          | 增加版本号和迁移逻辑            |

------

