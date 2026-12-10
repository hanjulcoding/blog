import { Cross2Icon, PlusIcon } from "@radix-ui/react-icons";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

const inputBox =
  "rounded-md border border-[rgb(var(--foreground))]/30 bg-transparent px-3 py-2 text-[rgb(var(--foreground))] focus:outline-none focus:ring-1 focus:ring-[rgb(var(--foreground))]";

interface RouletteItem {
  id: string;
  name: string;
  weight: number;
  color: string;
  angle?: number;
  angleSum?: number;
}

const COLORS = [
  "oklch(63.7% 0.237 25.331)", // red-500
  "oklch(70.5% 0.213 47.604)", // orange-500
  "oklch(76.9% 0.188 70.08)", // amber-500
  "oklch(79.5% 0.184 86.047)", // yellow-500
  "oklch(76.8% 0.233 130.85)", // lime-500
  "oklch(72.3% 0.219 149.579)", // green-500
  "oklch(69.6% 0.17 162.48)", // emerald-500
  "oklch(70.4% 0.14 182.503)", // teal-500
  "oklch(71.5% 0.143 215.221)", // cyan-500
  "oklch(68.5% 0.169 237.323)", // sky-500
  "oklch(62.3% 0.214 259.815)", // blue-500
  "oklch(58.5% 0.233 277.117)", // indigo-500
  "oklch(60.6% 0.25 292.717)", // violet-500
  "oklch(62.7% 0.265 303.9)", // purple-500
  "oklch(66.7% 0.295 322.15)", // fuchsia-500
  "oklch(65.6% 0.241 354.308)", // pink-500
  "oklch(64.5% 0.246 16.439)", // rose-500
  "oklch(55.4% 0.046 257.417)", // slate-500
  "oklch(55.1% 0.027 264.364)", // gray-500
  "oklch(55.2% 0.016 285.938)", // zinc-500
  "oklch(55.6% 0 0)", // neutral-500
  "oklch(55.3% 0.013 58.071)", // stone-500
  "oklch(54.2% 0.034 322.5)", // mauve-500
  "oklch(58% 0.031 107.3)", // olive-500
  "oklch(56% 0.021 213.5)", // mist-500
  "oklch(54.7% 0.021 43.1)", // taupe-500
];

const getRandomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

// Helper to get N unique random colors
const getUniqueRandomColors = (count: number) => {
  const shuffled = [...COLORS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const RoulettePage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Initialize with 3 unique colors
  const initialColors = useRef(getUniqueRandomColors(3)).current;

  const [items, setItems] = useState<RouletteItem[]>([
    { id: "1", name: "Item 1", weight: 1, color: initialColors[0] },
    { id: "2", name: "Item 2", weight: 1, color: initialColors[1] },
    { id: "3", name: "Item 3", weight: 1, color: initialColors[2] },
  ]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Animation state refs
  const requestRef = useRef<number>(0);
  const rotationRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const stoppingRef = useRef<number | null>(null);
  const dampingRef = useRef<number>(0);

  const processedItems = useMemo(() => {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let angleSum = 0;

    return items.map((item) => {
      const chance = totalWeight === 0 ? 0 : item.weight / totalWeight;
      const angle = 360 * chance;
      angleSum += angle;
      return {
        ...item,
        angle,
        angleSum,
        color: item.color || getRandomColor(),
      };
    });
  }, [items]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.45;

    ctx.clearRect(0, 0, width, height);

    // Draw Wheel
    if (processedItems.length > 0) {
      let lastAngle = 0;
      processedItems.forEach((item) => {
        const startAngle = (rotationRef.current + lastAngle - 90) * (Math.PI / 180);
        const endAngle =
          (rotationRef.current + lastAngle + (item.angle || 0) - 90) * (Math.PI / 180);

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        ctx.stroke();

        // Text
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(
          (rotationRef.current + lastAngle + (item.angle || 0) / 2 - 90) * (Math.PI / 180)
        );
        ctx.textAlign = "right";
        ctx.fillStyle = "white";
        ctx.font = "bold 16px sans-serif";
        ctx.shadowColor = "black";
        ctx.shadowBlur = 4;
        ctx.fillText(item.name, radius - 20, 5);
        ctx.restore();

        lastAngle += item.angle || 0;
      });
    }

    // Draw Pin
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius + 20);
    ctx.lineTo(centerX - 15, centerY - radius - 15);
    ctx.lineTo(centerX + 15, centerY - radius - 15);
    ctx.closePath();
    ctx.fillStyle = "#ef4444"; // Red
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "black"; // Black border
    ctx.stroke();

    // Draw Center Circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, 10, 0, 2 * Math.PI);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.lineWidth = 1; // Reset line width
    ctx.strokeStyle = "black"; // Optional: border for center circle
    ctx.stroke();
  }, [processedItems]);

  const animate = useCallback(
    (time: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const deltaTime = time - lastTimeRef.current;
      lastTimeRef.current = time;

      if (stoppingRef.current) {
        if (Date.now() - stoppingRef.current > 15000) {
          velocityRef.current = 0;
          stoppingRef.current = null;
        }
      }

      if (dampingRef.current > 0) {
        velocityRef.current -=
          Math.max(20, Math.min(velocityRef.current * 0.5, dampingRef.current)) *
          (deltaTime / 1000);
      }

      // Check if stopped
      if (velocityRef.current <= 0 && dampingRef.current > 0 && isSpinning) {
        velocityRef.current = 0;
        setIsSpinning(false); // This will trigger re-render
        setIsStopping(false);

        // Calculate winner
        let currentAngle = 360 - (rotationRef.current % 360);

        const winnerItem = processedItems.find((item) => {
          // We need to normalize currentAngle to be checked against angleSum
          // item.angleSum is the END of the slice.
          // item.angleSum - item.angle is the START of the slice.
          const start = item.angleSum! - item.angle!;
          const end = item.angleSum!;
          return start <= currentAngle && currentAngle <= end;
        });

        if (winnerItem) {
          setWinner(winnerItem.name);
          setIsModalOpen(true);
        }
      }

      if (velocityRef.current > 0) {
        rotationRef.current += velocityRef.current * (deltaTime / 1000);
        rotationRef.current %= 360;
      }

      draw();
      requestRef.current = requestAnimationFrame(animate);
    },
    [draw, isSpinning, processedItems]
  ); // Note: adding isSpinning to deps might cause issues if it changes frequently, but here it changes only on start/stop.

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [animate]);

  const toggleSpin = () => {
    if (isSpinning) {
      if (isStopping) return;
      // Stop
      stoppingRef.current = Date.now();
      dampingRef.current = 360 * (0.5 + 0.1 * Math.random());
      setIsStopping(true);
    } else {
      // Start
      if (processedItems.length === 0) return;
      setIsSpinning(true);
      setIsStopping(false);
      setWinner(null);
      velocityRef.current = 4 * 360 + Math.random() * 360;
      dampingRef.current = 0;
      stoppingRef.current = null;
    }
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name: `Item ${prev.length + 1}`,
        weight: 1,
        color: getRandomColor(),
      },
    ]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, field: keyof RouletteItem, value: string | number) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  return (
    <div className="flex flex-col gap-8 lg:flex-row">
      <div className="flex flex-1 flex-col items-center justify-center">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="aspect-square w-full max-w-[500px]"
        />
        <Button
          size="lg"
          className="mt-8 px-8 py-6 text-xl"
          onClick={toggleSpin}
          disabled={isStopping}
        >
          {isStopping ? "멈추는 중..." : isSpinning ? "멈춰!" : "돌려돌려 돌림판~"}
        </Button>

        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md rounded-lg bg-[rgb(var(--background))] p-6 shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-center text-2xl font-bold">🥳 축하합니다! 🎉</h2>
              <div className="flex flex-col items-center justify-center py-8">
                <div className="mb-4 text-4xl font-extrabold">{winner}</div>
                <div className="text-xl text-gray-500 dark:text-gray-400">당첨되었습니다! 🎊</div>
              </div>
              <Button onClick={() => setIsModalOpen(false)} className="w-full" autoFocus>
                확인
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex w-full flex-col rounded-lg border border-[rgb(var(--foreground))]/20 p-6 lg:w-1/3">
        <div className="mb-4 flex items-center justify-between text-lg font-semibold">
          항목
          <Button size="sm" onClick={addItem} aria-label="항목 추가">
            <PlusIcon className="h-4 w-4" />
          </Button>
        </div>
        <div className="max-h-[500px] space-y-4 overflow-y-auto">
          {items.map((item) => (
            <div key={item.id} className="flex items-end gap-2">
              <input
                className={`${inputBox} min-w-0 flex-1`}
                value={item.name}
                onChange={(e) => updateItem(item.id, "name", e.target.value)}
              />
              <input
                className={`${inputBox} w-20 shrink-0`}
                type="number"
                min="1"
                value={item.weight}
                onChange={(e) => updateItem(item.id, "weight", parseInt(e.target.value) || 1)}
              />
              <Button
                variant="ghost"
                size="icon"
                className="mb-0.5"
                onClick={() => removeItem(item.id)}
                aria-label="항목 삭제"
              >
                <Cross2Icon className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RoulettePage;
