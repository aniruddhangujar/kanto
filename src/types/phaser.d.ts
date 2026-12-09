declare module 'phaser' {
  const Phaser: any;
  export = Phaser;
}

declare namespace Phaser {
  type Game = any;
  type Scene = any;
  namespace GameObjects {
    type Container = any;
    type Text = any;
    type Graphics = any;
    type Sprite = any;
    type Image = any;
    type Arc = any;
  }
  namespace Types {
    namespace Input {
      namespace Keyboard {
        type CursorKeys = any;
      }
    }
  }
  namespace Input {
    namespace Keyboard {
      type Key = any;
    }
  }
  namespace Physics {
    namespace Arcade {
      type StaticGroup = any;
    }
  }
}
