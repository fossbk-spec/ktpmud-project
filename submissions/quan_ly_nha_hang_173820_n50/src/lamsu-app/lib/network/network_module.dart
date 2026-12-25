import 'package:core_bloc/core_bloc.dart';
import 'package:core_bloc/network/network_auth_config.dart';
import 'package:flutter/material.dart';
import 'package:lamsu_app/res/my_k.dart';
import 'package:lamsu_app/router/app_router.dart';

class NetworkModule {
  NetworkModule._();

  static final NetworkService instance = NetworkService(
    baseUrl: MyK.baseUrl,
    setupDurationTimeOut: const Duration(seconds: 60),
    showTokenValue: true,
    networkAuthConfig: NetworkAuthConfig(
      endpoint: "/api/auth/refresh-token",
      refreshToken: () => Storage.getSecureString(MyK.kRefreshTokenStorage),
      accessToken: () => Storage.getSecureString(MyK.kTokenStorage),
      buildRequestBody: (r) => {
        "refresh_token": r,
      },
      onRefreshSuccess: (response) async {
        final accessToken = response['access_token']?.toString() ?? "";
        final refreshToken = response['refresh_token']?.toString() ?? "";
        if(accessToken.isNotEmpty) {
          Storage.setSecureString(MyK.kTokenStorage, accessToken);
        }
        if(refreshToken.isNotEmpty) {
          Storage.setSecureString(MyK.kRefreshTokenStorage, refreshToken);
        }
      },
      onAuthenticationError: () {
        coreDialog(
          canPop: false,
          title: "Thông báo",
          body: Text("Phiên đăng nhập đã hết hạn, đăng xuất tài khoản"),
          actions: [ButtonAction(title: "Đăng xuất", onTap: () {
            pushNamedAndRemoveAll(AppRouter.login);
          },)]
        );
      },
    )
  );

}