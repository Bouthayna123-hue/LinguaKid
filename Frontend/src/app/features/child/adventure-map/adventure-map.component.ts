import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import Phaser from 'phaser';
import { Level } from '../../../core/models/level.model';

const ICONS: Record<string, string> = {
  animals: '🐾',
  fruits: '🍎',
  colors: '🎨',
  numbers: '🔢',
  family: '👨‍👩‍👧',
  school: '🎒',
  clothes: '👕',
  nature: '🌿',
  body: '👀',
  transport: '🚗'
};

@Component({
  selector: 'app-adventure-map',
  standalone: true,
  templateUrl: './adventure-map.component.html',
  styleUrl: './adventure-map.component.scss'
})
export class AdventureMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('gameContainer', { static: true })
  gameContainer!: ElementRef<HTMLDivElement>;

  @Input() levels: Level[] = [];
  @Output() levelSelected = new EventEmitter<Level>();

  private game?: Phaser.Game;
  private viewReady = false;

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.boot();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['levels'] && this.viewReady) this.boot();
  }

  ngOnDestroy(): void {
    this.game?.destroy(true);
  }

  private boot(): void {
    this.game?.destroy(true);
    const component = this;
    const levels = [...this.levels].sort((a, b) => a.order - b.order);

    class AdventureScene extends Phaser.Scene {
      constructor() {
        super('AdventureScene');
      }

      create(): void {
        const width = 1100;
        const height = 700;
        const sky = this.add.graphics();
        sky.fillGradientStyle(0x83d8f0, 0x83d8f0, 0xd9f5ff, 0xd9f5ff, 1);
        sky.fillRect(0, 0, width, height);
        this.add.circle(930, 100, 58, 0xffdc78).setAlpha(.92);
        this.add.ellipse(190, 470, 680, 280, 0x9bd99a);
        this.add.ellipse(800, 460, 850, 330, 0x83ce8b);
        this.add.ellipse(500, 570, 1200, 400, 0x6dbd7a);
        [[70, 45, 52], [400, 88, 39], [780, 45, 46]].forEach(([x, y, size]) => {
          this.add.ellipse(x, y, size, size * .55, 0xffffff).setAlpha(.75);
          this.add.ellipse(x + size * .45, y + 5, size * .75, size * .7, 0xffffff).setAlpha(.75);
          this.add.ellipse(x - size * .4, y + 8, size * .7, size * .6, 0xffffff).setAlpha(.75);
        });
        [[100, 355, '🌳'], [1000, 355, '🌲'], [1000, 175, '🌳'], [85, 600, '🌼'], [1040, 570, '🌷'], [520, 650, '🌻']].forEach(([x, y, icon]) => {
          this.add.text(Number(x), Number(y), String(icon), { fontSize: '42px' }).setOrigin(.5);
        });
        this.add.text(width / 2, 40, 'YOUR ADVENTURE PATH', { fontSize: '17px', color: '#317b68', fontStyle: 'bold', letterSpacing: 3 }).setOrigin(.5).setAlpha(.85);

        if (levels.length === 0) {
          this.add.text(width / 2, height / 2, 'The path is empty.\nAsk a teacher to add levels.', {
            fontSize: '28px',
            color: '#1d3b4f',
            fontStyle: 'bold',
            align: 'center'
          }).setOrigin(0.5);
          return;
        }

        const positions = levels.map((_, index) => spot(index, levels.length, width, height));
        const path = this.add.graphics();
        path.lineStyle(30, 0x8b6d42, .22);
        path.beginPath();
        path.moveTo(positions[0].x, positions[0].y + 8);
        positions.forEach(point => path.lineTo(point.x, point.y + 8));
        path.strokePath();
        path.lineStyle(22, 0xffe6a5, 1);
        path.beginPath();
        path.moveTo(positions[0].x, positions[0].y);
        positions.forEach(point => path.lineTo(point.x, point.y));
        path.strokePath();

        levels.forEach((level, index) => {
          const point = positions[index];
          const fill = level.completed ? 0xffd56a : level.unlocked ? 0xfff6df : 0x9bb0c0;
          this.add.circle(point.x, point.y + 8, 42, 0x446954).setAlpha(.2);
          const circle = this.add.circle(point.x, point.y, 38, fill);
          circle.setStrokeStyle(6, level.completed ? 0xf4b52f : level.unlocked ? 0xffffff : 0xc0d0d5);
          this.add.circle(point.x, point.y, 29, level.completed ? 0xffe596 : level.unlocked ? 0xffffff : 0xd7e1e3).setAlpha(.48);

          const icon = level.unlocked ? iconFor(level.gameType) : '🔒';
          this.add.text(point.x, point.y - 2, icon, { fontSize: '28px' }).setOrigin(0.5);
          this.add.text(point.x, point.y + 50, `${level.order}. ${level.title}`, {
            fontSize: '14px',
            color: '#24483d',
            fontStyle: 'bold',
            backgroundColor: '#fffdf2',
            padding: { x: 10, y: 6 },
            stroke: '#ffffff', strokeThickness: 2
          }).setOrigin(0.5);

          if (level.completed) {
            this.add.text(point.x, point.y + 72, '⭐'.repeat(Math.max(1, level.stars)), {
              fontSize: '14px'
            }).setOrigin(0.5);
          }

          if (!level.unlocked) return;

          circle.setInteractive({ useHandCursor: true });
          circle.on('pointerover', () => circle.setScale(1.12));
          circle.on('pointerout', () => circle.setScale(1));
          circle.on('pointerdown', () => component.levelSelected.emit(level));
        });

        const current = levels.find(level => level.unlocked && !level.completed) ?? levels[0];
        const currentSpot = positions[levels.indexOf(current)];
        this.add.text(currentSpot.x - 46, currentSpot.y + 18, '🧒', { fontSize: '36px' });
      }
    }

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      width: 1100,
      height: 700,
      parent: this.gameContainer.nativeElement,
      backgroundColor: '#8fd4ef',
      scene: AdventureScene,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }
    });
  }
}

function iconFor(gameType: string): string {
  if (gameType === 'PictureToWord') return '🖼️';
  if (gameType === 'SayIt') return '🎤';
  if (gameType === 'Memory') return '🧠';
  return '⭐';
}

function spot(index: number, count: number, width: number, height: number): { x: number; y: number } {
  const columns = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(count))));
  const rows = Math.ceil(count / columns);
  const column = index % columns;
  const row = Math.floor(index / columns);
  const visualColumn = row % 2 === 0 ? column : columns - 1 - column;
  const xGap = (width - 180) / Math.max(1, columns - 1);
  const yGap = (height - 220) / Math.max(1, rows - 1);
  return {
    x: 90 + visualColumn * xGap,
    y: height - 120 - row * yGap
  };
}
