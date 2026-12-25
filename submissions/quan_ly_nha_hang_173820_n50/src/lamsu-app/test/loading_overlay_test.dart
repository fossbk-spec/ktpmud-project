import 'package:core_bloc/common/core_utils.dart';
import 'package:core_bloc/widget/widget_wait.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  setUp(() {
    coreNavigatorKey = GlobalKey<NavigatorState>();
  });

  Future<void> mountApp(WidgetTester tester) async {
    await tester.pumpWidget(MaterialApp(
      navigatorKey: coreNavigatorKey,
      home: const Scaffold(body: Text('Home')),
    ));
  }

  testWidgets('closing loading preserves a dialog above it', (tester) async {
    await mountApp(tester);
    final loading = openLoadingOverlay();
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.byType(WidgetWait), findsOneWidget);

    final dialog = showDialog<void>(
      context: coreNavigatorKey.currentContext!,
      builder: (_) => const AlertDialog(content: Text('Other dialog')),
    );
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));

    closeLoadingOverlay();
    await tester.pumpAndSettle();
    await loading;
    expect(find.byType(WidgetWait), findsNothing);
    expect(find.text('Other dialog'), findsOneWidget);

    closeLoadingOverlay();
    await tester.pumpAndSettle();
    expect(find.text('Other dialog'), findsOneWidget);

    coreNavigatorKey.currentState!.pop();
    await tester.pumpAndSettle();
    await dialog;
  });

  testWidgets('closing already popped loading preserves the current page',
      (tester) async {
    await mountApp(tester);
    coreNavigatorKey.currentState!.push(MaterialPageRoute<void>(
      builder: (_) => const Scaffold(body: Text('Details')),
    ));
    await tester.pumpAndSettle();

    final loading = openLoadingOverlay();
    await tester.pump();
    coreNavigatorKey.currentState!.pop();
    closeLoadingOverlay();
    await tester.pumpAndSettle();
    await loading;

    expect(find.text('Details'), findsOneWidget);
    expect(find.byType(WidgetWait), findsNothing);
  });

  testWidgets('each close removes only the latest loading overlay', (tester) async {
    await mountApp(tester);
    final first = openLoadingOverlay();
    final second = openLoadingOverlay();
    closeLoadingOverlay();
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 300));
    await second;
    expect(find.byType(WidgetWait), findsOneWidget);

    closeLoadingOverlay();
    closeLoadingOverlay();
    await tester.pumpAndSettle();
    await first;
    expect(find.byType(WidgetWait), findsNothing);
    expect(find.text('Home'), findsOneWidget);
  });
}
