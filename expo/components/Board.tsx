import { Image } from "expo-image";
import type { Color, PieceSymbol, Square } from "chess.js";
import { Pressable, View } from "react-native";

import { useThemeColors } from "@/lib/theme";

export type BoardPiece = { type: PieceSymbol; color: Color; square: Square } | null;

// Merida, the piece set masterchess.live uses by default.
const ART: Record<string, number> = {
  wp: require("../assets/pieces/wP.svg"),
  wn: require("../assets/pieces/wN.svg"),
  wb: require("../assets/pieces/wB.svg"),
  wr: require("../assets/pieces/wR.svg"),
  wq: require("../assets/pieces/wQ.svg"),
  wk: require("../assets/pieces/wK.svg"),
  bp: require("../assets/pieces/bP.svg"),
  bn: require("../assets/pieces/bN.svg"),
  bb: require("../assets/pieces/bB.svg"),
  br: require("../assets/pieces/bR.svg"),
  bq: require("../assets/pieces/bQ.svg"),
  bk: require("../assets/pieces/bK.svg"),
};

const NAMES: Record<PieceSymbol, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const FILES = "abcdefgh";

type BoardProps = {
  /** Rows from the eighth rank down, as chess.js `board()` returns them. */
  position: BoardPiece[][];
  size: number;
  selected: Square | null;
  targets: readonly Square[];
  lastMove: { from: Square; to: Square } | null;
  checkSquare: Square | null;
  disabled?: boolean;
  onSquarePress: (square: Square) => void;
};

export function Board({ position, size, selected, targets, lastMove, checkSquare, disabled, onSquarePress }: BoardProps) {
  const c = useThemeColors();
  const cell = size / 8;
  return (
    <View style={{ width: size, height: size }} accessibilityLabel="Chess board">
      {position.map((row, r) => (
        <View key={r} style={{ flexDirection: "row", width: size, height: cell }}>
          {row.map((piece, f) => {
            const square = `${FILES[f] ?? "a"}${8 - r}` as Square;
            const dark = (r + f) % 2 === 1;
            const isLast = lastMove !== null && (lastMove.from === square || lastMove.to === square);
            const isSelected = selected === square;
            const isTarget = targets.includes(square);
            const fill = checkSquare === square ? c.boardCheck : dark ? c.boardDark : c.boardLight;
            return (
              <Pressable
                key={square}
                disabled={disabled}
                onPress={() => onSquarePress(square)}
                accessibilityRole="button"
                accessibilityLabel={piece ? `${square}, ${piece.color === "w" ? "white" : "black"} ${NAMES[piece.type]}` : square}
                accessibilityState={{ selected: isSelected }}
                style={{ width: cell, height: cell, backgroundColor: fill, alignItems: "center", justifyContent: "center" }}
              >
                {isLast || isSelected ? (
                  <View
                    pointerEvents="none"
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      bottom: 0,
                      left: 0,
                      backgroundColor: c.boardLast,
                      opacity: isSelected ? 0.9 : 0.62,
                    }}
                  />
                ) : null}
                {piece ? (
                  <Image
                    source={ART[`${piece.color}${piece.type}`]}
                    style={{ width: cell * 0.94, height: cell * 0.94 }}
                    contentFit="contain"
                    accessible={false}
                  />
                ) : null}
                {isTarget ? (
                  <View
                    pointerEvents="none"
                    style={
                      piece
                        ? {
                            position: "absolute",
                            width: cell * 0.92,
                            height: cell * 0.92,
                            borderRadius: cell,
                            borderWidth: cell * 0.08,
                            borderColor: c.boardMark,
                            opacity: 0.3,
                          }
                        : {
                            position: "absolute",
                            width: cell * 0.3,
                            height: cell * 0.3,
                            borderRadius: cell,
                            backgroundColor: c.boardMark,
                            opacity: 0.28,
                          }
                    }
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
