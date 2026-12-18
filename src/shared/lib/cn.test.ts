import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("조건이 거짓인 클래스는 빼고 합친다", () => {
    // Arrange
    const isActive = false;

    // Act
    const result = cn("px-4", isActive && "bg-accent", undefined, "py-2");

    // Assert
    expect(result).toBe("px-4 py-2");
  });

  it("같은 속성의 Tailwind 클래스가 겹치면 뒤의 것만 남긴다", () => {
    // Act
    const result = cn("px-4 text-sm", "px-8");

    // Assert
    expect(result).toBe("text-sm px-8");
  });
});
