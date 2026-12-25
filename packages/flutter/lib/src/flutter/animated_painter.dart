/// Custom painter for animated blobavatar frames.
library;

import 'dart:ui' as ui;

import 'package:flutter/foundation.dart' show Listenable;
import 'package:flutter/rendering.dart' show CustomPainter;

import 'animated_renderer.dart';

typedef AnimatedBlobavatarFrameBuilder = AnimatedBlobavatarFrame Function();

/// Paints elapsed-time frames from a cached [AnimatedBlobavatarRenderer].
class AnimatedBlobavatarPainter extends CustomPainter {
  /// The cached renderer whose paths are reused across frames.
  final AnimatedBlobavatarRenderer renderer;

  /// Produces the current pose, colors, and motion values for each repaint.
  final AnimatedBlobavatarFrameBuilder frameBuilder;

  /// Creates an animated painter driven by [repaint].
  AnimatedBlobavatarPainter({
    required this.renderer,
    required this.frameBuilder,
    required Listenable repaint,
  }) : super(repaint: repaint);

  /// Evaluates and returns the frame that would be painted now.
  AnimatedBlobavatarFrame get currentFrame => frameBuilder();

  @override
  void paint(ui.Canvas canvas, ui.Size size) =>
      renderer.paint(canvas, size, currentFrame);

  @override
  bool shouldRepaint(covariant AnimatedBlobavatarPainter oldDelegate) =>
      oldDelegate.renderer != renderer;
}
