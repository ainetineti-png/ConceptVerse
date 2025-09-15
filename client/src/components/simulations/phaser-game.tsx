import { useEffect, useRef } from "react";
import { SimulationType } from "@/types/simulations";

interface PhaserGameProps {
  topic: string;
  simulationData: SimulationType;
}

export default function PhaserGame({ topic, simulationData }: PhaserGameProps) {
  const gameRef = useRef<HTMLDivElement>(null);
  const phaserGameRef = useRef<any>(null);

  useEffect(() => {
    if (!gameRef.current) return;

    const initPhaser = async () => {
      try {
        const Phaser = await import('phaser');

        const preload = function(this: Phaser.Scene) {
          // Create simple colored rectangles for sprites
          this.add.rectangle(400, 300, 800, 600, 0x1a1a2e);
        };

        const create = function(this: Phaser.Scene) {
          // Create platforms
          const platforms = this.physics.add.staticGroup();
          
          // Ground
          const ground = this.add.rectangle(400, 568, 800, 64, 0x00ff00);
          this.physics.add.existing(ground, true);
          platforms.add(ground);

          // Ledges
          const ledge1 = this.add.rectangle(600, 400, 400, 32, 0x00ff00);
          this.physics.add.existing(ledge1, true);
          platforms.add(ledge1);

          const ledge2 = this.add.rectangle(50, 250, 400, 32, 0x00ff00);
          this.physics.add.existing(ledge2, true);
          platforms.add(ledge2);

          // Player
          const player = this.add.rectangle(100, 450, 32, 48, 0x0099ff);
          this.physics.add.existing(player);
          (player.body as Phaser.Physics.Arcade.Body).setBounce(0.2);
          (player.body as Phaser.Physics.Arcade.Body).setCollideWorldBounds(true);

          // Player physics
          this.physics.add.collider(player, platforms);

          // Collectibles (atoms/molecules)
          const collectibles = this.physics.add.group({
            key: 'collectible',
            repeat: 11,
            setXY: { x: 12, y: 0, stepX: 70 }
          });

          collectibles.children.entries.forEach((child) => {
            const collectible = this.add.circle(0, 0, 16, 0xff6b6b);
            this.physics.add.existing(collectible);
            (collectible.body as Phaser.Physics.Arcade.Body).setBounce(0.4);
            child.destroy();
            collectibles.add(collectible);
          });

          this.physics.add.collider(collectibles, platforms);

          // Player controls
          const cursors = this.input.keyboard?.createCursorKeys();

          // Collect items
          this.physics.add.overlap(player, collectibles, (player, collectible) => {
            (collectible as Phaser.GameObjects.GameObject).destroy();
          });

          // Store references for update function
          (this as any).player = player;
          (this as any).cursors = cursors;

          // UI Text
          this.add.text(16, 16, `Learning Game: ${topic}`, { 
            fontSize: '24px', 
            color: '#ffffff' 
          });
          this.add.text(16, 50, 'Use arrow keys to move and collect atoms!', { 
            fontSize: '16px', 
            color: '#aaaaaa' 
          });
        };

        const update = function(this: Phaser.Scene) {
          const player = (this as any).player;
          const cursors = (this as any).cursors;

          if (!player || !cursors) return;

          if (cursors.left.isDown) {
            (player.body as Phaser.Physics.Arcade.Body).setVelocityX(-160);
          } else if (cursors.right.isDown) {
            (player.body as Phaser.Physics.Arcade.Body).setVelocityX(160);
          } else {
            (player.body as Phaser.Physics.Arcade.Body).setVelocityX(0);
          }

          if (cursors.up.isDown && (player.body as Phaser.Physics.Arcade.Body).touching.down) {
            (player.body as Phaser.Physics.Arcade.Body).setVelocityY(-330);
          }
        };

        const config: Phaser.Types.Core.GameConfig = {
          type: Phaser.AUTO,
          width: gameRef.current!.offsetWidth,
          height: gameRef.current!.offsetHeight,
          parent: gameRef.current,
          backgroundColor: '#1a1a2e',
          physics: {
            default: 'arcade',
            arcade: {
              gravity: { x: 0, y: 300 },
              debug: false
            }
          },
          scene: {
            preload: preload,
            create: create,
            update: update
          }
        };

        const game = new Phaser.Game(config);
        phaserGameRef.current = game;

        return () => {
          game.destroy(true);
        };
      } catch (error) {
        console.error("Failed to load Phaser.js:", error);
        if (gameRef.current) {
          gameRef.current.innerHTML = `
            <div class="flex items-center justify-center h-full bg-card rounded-lg">
              <div class="text-center">
                <h3 class="text-lg font-semibold mb-2">Educational Game</h3>
                <p class="text-muted-foreground">Interactive learning game for: ${topic}</p>
                <p class="text-sm text-muted-foreground mt-2">Loading Phaser.js...</p>
              </div>
            </div>
          `;
        }
      }
    };

    initPhaser();

    return () => {
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
      }
    };
  }, [topic, simulationData]);

  return (
    <div 
      ref={gameRef} 
      className="w-full h-full"
      data-testid="phaser-game"
    />
  );
}
