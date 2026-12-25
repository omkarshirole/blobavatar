/// The [CustomPainter] that backs the [Blobavatar] widget.
library;

import 'dart:ui' as ui;

import 'package:flutter/rendering.dart' show CustomPainter;

import 'package:blobavatar/blobavatar.dart' show BlobavatarOptions;

import 'renderer.dart';

/// Paints a static blobavatar through [BlobavatarRenderer].
///
/// The painter owns the repaint decision ([shouldRepaint] compares the seed
/// and the options by value), not the sizing — the enclosing widget owns the
/// constraints. Sizing changes alone never repaint, since the renderer maps
/// the viewBox onto whatever canvas it is given.
class BlobavatarPainter extends CustomPainter {
  /// The name resolved by this painter.
  final String name;

  /// The immutable core options resolved by this painter.
  final BlobavatarOptions options;

  /// The wrapped renderer, kept so tests and the widget can share one
  /// resolution instead of resolving twice.
  final BlobavatarRenderer renderer;

  /// Creates a static painter and resolves its renderer immediately.
  BlobavatarPainter(
      {required this.name, this.options = const BlobavatarOptions()})
      : renderer = BlobavatarRenderer(name: name, options: options);

  @override
  void paint(ui.Canvas canvas, ui.Size size) => renderer.paint(canvas, size);

  @override
  bool shouldRepaint(covariant BlobavatarPainter oldDelegate) =>
      oldDelegate.name != name || oldDelegate.options != options;
}
