import 'dart:js_interop';
import 'dart:js_interop_unsafe';

/// Calls `window.obTourTarget(name, x, y, width, height)` if the onboarding script defined it (demo build only).
void reportTourTarget(String name, double x, double y, double width, double height) {
  if (!globalContext.has('obTourTarget')) return;
  globalContext.callMethodVarArgs('obTourTarget'.toJS, [name.toJS, x.toJS, y.toJS, width.toJS, height.toJS]);
}
