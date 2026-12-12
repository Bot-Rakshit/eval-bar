import { memo } from 'react';
import { ChessiroCanvas } from 'chessiro-canvas';

export interface FeaturedBoardProps {
  /** Position to show (full FEN or placement only). */
  fen: string;
  /** Highlight for the move that led here; chessiro animates the change itself. */
  lastMove: { from: string; to: string } | null;
}

/** The featured game, edge to edge: no frame, notation or margin. Fills its parent's width. */
function FeaturedBoard({ fen, lastMove }: FeaturedBoardProps) {
  return (
    <ChessiroCanvas
      position={fen}
      lastMove={lastMove}
      orientation="white"
      interactive={false}
      allowDragging={false}
      allowDrawingArrows={false}
      showNotation={false}
      showMargin={false}
      moveAnimation="elegant"
      style={{ width: '100%' }}
    />
  );
}

export default memo(FeaturedBoard);
