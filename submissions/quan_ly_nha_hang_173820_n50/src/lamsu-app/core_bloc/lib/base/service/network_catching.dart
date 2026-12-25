import 'package:core_bloc/base/service/view_status.dart';
import 'package:core_bloc/common/core_utils.dart';
import 'package:core_bloc/network/network_exception.dart';
import 'package:core_bloc/network/network_exception_handler.dart';

enum LoadingNetworkType {
  none,
  overlay,
  normal
}

mixin NetworkCatching {
  ViewStateBloc get viewState;

  Future<void> runNetworkCatching<T>({
    required Future<Result<T>> Function() action,
    void Function(T data)? onSuccess,
    void Function(int code, String message, dynamic res)? onFailure,
    LoadingNetworkType loadingType = LoadingNetworkType.normal,
    // bool autoReconnect
  }) async {
    if (loadingType == LoadingNetworkType.normal) {
      viewState.add(ViewStateEventLoading());
    } else if (loadingType == LoadingNetworkType.overlay) {
      openLoadingOverlay();
    }
    try {
      final response = await action();
      if (loadingType == LoadingNetworkType.overlay) {
        closeLoadingOverlay();
      }
      switch (response) {
        case Success(value: final data):
          onSuccess?.call(data);
          viewState.add(ViewStateEventSuccess());
        case Failure(code: final code, message: final msg, res: final res):
          onFailure != null
            ? onFailure(code, msg, res)
            : viewState.add(ViewStateEventFailure(code, msg, res));
      }
    } on SessionExpiredException {
      if (loadingType == LoadingNetworkType.normal) {
        viewState.add(ViewStateEventFailure());
      }
    }
  }
}