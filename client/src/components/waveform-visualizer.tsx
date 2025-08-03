import { useEffect, useRef } from "react";

interface WaveformVisualizerProps {
  audioBuffer: AudioBuffer | null;
  isPlaying: boolean;
  currentTime: number;
}

export default function WaveformVisualizer({
  audioBuffer,
  isPlaying,
  currentTime,
}: WaveformVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, rect.width, rect.height);

    if (audioBuffer) {
      drawWaveform(ctx, audioBuffer, rect.width, rect.height, currentTime, isPlaying);
    } else {
      drawPlaceholder(ctx, rect.width, rect.height);
    }
  }, [audioBuffer, currentTime, isPlaying]);

  const drawWaveform = (
    ctx: CanvasRenderingContext2D,
    buffer: AudioBuffer,
    width: number,
    height: number,
    currentTime: number,
    isPlaying: boolean
  ) => {
    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / width);
    const amp = height / 2;

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();

    for (let i = 0; i < width; i++) {
      let min = 1.0;
      let max = -1.0;
      
      for (let j = 0; j < step; j++) {
        const datum = data[(i * step) + j];
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }

      const x = i;
      const yMin = (1 + min) * amp;
      const yMax = (1 + max) * amp;

      if (i === 0) {
        ctx.moveTo(x, yMin);
      } else {
        ctx.lineTo(x, yMin);
      }
      ctx.lineTo(x, yMax);
    }

    ctx.stroke();

    // Draw progress indicator
    if (isPlaying && buffer.duration > 0) {
      const progressX = (currentTime / buffer.duration) * width;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(progressX, 0);
      ctx.lineTo(progressX, height);
      ctx.stroke();
    }
  };

  const drawPlaceholder = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ) => {
    const barCount = 24;
    const barWidth = 2;
    const barSpacing = width / barCount;
    
    ctx.fillStyle = '#3b82f6';
    
    for (let i = 0; i < barCount; i++) {
      const barHeight = Math.random() * (height * 0.8) + (height * 0.1);
      const x = i * barSpacing + (barSpacing - barWidth) / 2;
      const y = (height - barHeight) / 2;
      
      ctx.fillRect(x, y, barWidth, barHeight);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
