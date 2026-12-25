/// The Flutter widget layer of the blobavatar SDK.
///
/// ```dart
/// import 'package:blobavatar/flutter.dart';
///
/// AnimatedBlobavatar(name: 'alain@example.com', size: 48)
/// ```
///
/// The widgets paint the deterministic generation-2 layout through
/// `dart:ui` primitives — the same math the parity fixture pins against the
/// TypeScript core. For the pure, Flutter-independent engine (hash, traits,
/// palette, layout), import `package:blobavatar/blobavatar.dart` instead.
library;

export 'package:blobavatar/blobavatar.dart'
    show
        Backdrop,
        BackdropGeometry,
        BlobavatarOptions,
        Palette,
        Pose,
        MotionFrame,
        MotionSeeds,
        MotionWrap,
        motionAt,
        motionSeedsFor,
        Expression,
        idle,
        happy,
        sad,
        mad,
        surprised,
        wink,
        sleepy,
        smug,
        unsure,
        scared,
        love,
        shy,
        sick,
        thinking,
        expressions;

export 'src/flutter/animated_painter.dart' show AnimatedBlobavatarPainter;
export 'src/flutter/animated_renderer.dart'
    show AnimatedBlobavatarFrame, AnimatedBlobavatarRenderer;
export 'src/flutter/animated_widget.dart'
    show AnimatedBlobavatar, BlobavatarAnimation;
export 'src/flutter/painter.dart' show BlobavatarPainter;
export 'src/flutter/renderer.dart' show BlobavatarRenderer;
export 'src/flutter/widget.dart' show Blobavatar;
