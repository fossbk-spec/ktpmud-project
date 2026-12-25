import 'package:core_bloc/core_bloc.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_native_splash/flutter_native_splash.dart';
import 'package:lamsu_app/common/role_manager.dart';
import 'package:lamsu_app/common/theme_config.dart';
import 'package:lamsu_app/dependence/injection.dart';
import 'package:lamsu_app/res/my_k.dart';
import 'package:lamsu_app/router/app_router.dart';
import 'package:lamsu_app/router/layout_registry.g.dart';
import 'package:lamsu_app/shared/share_bindings.g.dart';

void main() async {
  WidgetsBinding w = WidgetsFlutterBinding.ensureInitialized();
  if (!kIsWeb) {
    FlutterNativeSplash.preserve(widgetsBinding: w);
  }
  await Storage.load();
  LayoutRegistry.init();
  configureDependencies();
  initializePublicApi();
  String? token;
  try {
    token = await Storage.getSecureString(MyK.kTokenStorage);
  } catch (_) {
    token = null;
  }
  final initialRoute = (token == null || token.isEmpty)
      ? AppRouter.login
      : (role.isGuest ? AppRouter.guestTablet : AppRouter.lamsuLayout);
  if (!kIsWeb) {
    FlutterNativeSplash.remove();
  }
  runApp(MyApp(initialRoute));
}

class MyApp extends StatelessWidget {
  final String? initialRoute;
  const MyApp(this.initialRoute, {super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Lamsu App',
      debugShowCheckedModeBanner: false,
      theme: themeLight,
      darkTheme: themeDark,
      themeMode: ThemeMode.dark,
      navigatorKey: coreNavigatorKey,
      localizationsDelegates: CoreLocalizations.localizationsDelegates,
      supportedLocales: CoreLocalizations.supportedLocales,
      locale: Locale('vi'),
      onGenerateRoute: AppRouter.generateRoute,
      initialRoute: initialRoute,
    );
  }
}
