import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:blobavatar/blobavatar.dart' as core;
import 'package:blobavatar/flutter.dart';

void main() {
  final TestWidgetsFlutterBinding binding =
      TestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('renders a name at a pinned size', (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Center(child: Blobavatar(name: 'alain', size: 48)),
      ),
    );
    final Finder figure = find.byWidgetPredicate(
      (Widget w) => w is CustomPaint && w.painter is BlobavatarPainter,
    );
    expect(figure, findsOneWidget);
    final Size layout = tester.getSize(figure);
    expect(layout.width, 48);
    expect(layout.height, 48);
  });

  testWidgets('repaints when name or options change and not otherwise',
      (tester) async {
    expect(binding, isNotNull);
    // Exercise the painter's shouldRepaint contract directly.
    final BlobavatarPainter a = BlobavatarPainter(
        name: 'alain', options: const core.BlobavatarOptions());
    final BlobavatarPainter same = BlobavatarPainter(
        name: 'alain', options: const core.BlobavatarOptions());
    final BlobavatarPainter otherName =
        BlobavatarPainter(name: 'bob', options: const core.BlobavatarOptions());
    final BlobavatarPainter otherHue = BlobavatarPainter(
        name: 'alain', options: const core.BlobavatarOptions(hue: 200));
    final BlobavatarPainter otherBg = BlobavatarPainter(
        name: 'alain',
        options:
            const core.BlobavatarOptions(background: core.Backdrop.square));

    expect(a.shouldRepaint(same), isFalse, reason: 'identical config');
    expect(a.shouldRepaint(otherName), isTrue, reason: 'name change');
    expect(a.shouldRepaint(otherHue), isTrue, reason: 'hue change');
    expect(a.shouldRepaint(otherBg), isTrue, reason: 'background change');
  });

  testWidgets('option forwarding reaches the renderer exactly', (tester) async {
    final core.BlobavatarOptions opts = core.BlobavatarOptions(
      hue: 210,
      tone: 0.5,
      normalize: false,
      traits: const {'shape': 0.99},
      background: core.Backdrop.squircle,
    );
    final BlobavatarPainter painter =
        BlobavatarPainter(name: 'alain', options: opts);
    expect(painter.renderer.options, same(opts));
    expect(painter.renderer.hasBackdrop, isTrue);
    // The renderer resolved the same options: the squircle backdrop must be
    // present (hasBackdrop) and the layout must reflect the pinned shape.
    final core.BlobavatarLayout layout = core.layoutFor('alain', opts);
    expect(layout.shape, 'triangle');
  });

  testWidgets('renders every static expression value', (tester) async {
    for (final core.Expression expression in core.expressions) {
      await tester.pumpWidget(
        MaterialApp(
          home: Center(
            child: Blobavatar(
              name: 'expression-${expression.name}',
              size: 48,
              options: core.BlobavatarOptions(expression: expression),
            ),
          ),
        ),
      );
      final CustomPaint paint = tester.widget<CustomPaint>(
        find.byWidgetPredicate(
          (widget) =>
              widget is CustomPaint && widget.painter is BlobavatarPainter,
        ),
      );
      final painter = paint.painter! as BlobavatarPainter;
      expect(painter.options.expression, expression, reason: expression.name);
    }
  });

  testWidgets('semantics: semanticLabel sets an image semantic',
      (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Center(
          child: Blobavatar(
              name: 'alain', size: 32, semanticLabel: 'Avatar of Alain'),
        ),
      ),
    );
    final Finder sem = find.bySemanticsLabel('Avatar of Alain');
    expect(sem, findsOneWidget);
  });
}
