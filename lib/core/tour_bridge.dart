import 'dart:async';
import 'package:flutter/widgets.dart';
import 'demo.dart';
import 'tour_bridge_stub.dart' if (dart.library.js_interop) 'tour_bridge_web.dart';

/// Hosted demo only: tells the onboarding tour (demo/onboarding/onboarding.js) where a navigation control is on screen.
///
/// Flutter draws to a canvas, and its semantics DOM did not include the app header, so the control reports its own
/// rectangle; the page keeps an invisible `data-tour="<name>"` anchor over it for the spotlight. Outside the demo build
/// the child is returned unchanged.
class TourAnchor extends StatefulWidget {
  const TourAnchor({super.key, required this.name, required this.child});

  final String name;
  final Widget child;

  @override
  State<TourAnchor> createState() => _TourAnchorState();
}

class _TourAnchorState extends State<TourAnchor> {
  Timer? _timer;
  Rect? _last;

  @override
  void initState() {
    super.initState();
    if (!Demo.enabled) return;
    // Layout changes (resize, drawer opening) are picked up within half a second.
    _timer = Timer.periodic(const Duration(milliseconds: 500), (_) => _report());
  }

  void _report() {
    if (!mounted) return;
    final box = context.findRenderObject();
    if (box is! RenderBox || !box.hasSize || !box.attached) return;
    final rect = box.localToGlobal(Offset.zero) & box.size;
    if (rect == _last) return;
    _last = rect;
    reportTourTarget(widget.name, rect.left, rect.top, rect.width, rect.height);
  }

  @override
  void dispose() {
    _timer?.cancel();
    if (Demo.enabled) reportTourTarget(widget.name, 0, 0, 0, 0);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (Demo.enabled) WidgetsBinding.instance.addPostFrameCallback((_) => _report());
    return widget.child;
  }
}
