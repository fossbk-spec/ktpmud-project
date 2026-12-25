import 'package:core_bloc/base/base_bloc.dart';
import 'package:core_bloc/base/service/view_status.dart';
import 'package:core_bloc/common/context_extension.dart';
import 'package:core_bloc/common/scaffold_extension.dart';
import 'package:core_bloc/widget/widget_wait.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:meta/meta.dart';
abstract class BaseView extends StatefulWidget {
  final Object? args;
  const BaseView({super.key, this.args});
}

abstract class BaseViewState<
  V extends BaseView,
  B extends BaseBloc,
  S
> extends State<V> {

  late        S state;
  late final  B bloc;
  bool _isArgsInitialized = false;

  /// Lấy arguments truyền vào từ widget.args hoặc từ ModalRoute (Navigator.pushNamed)
  Object? get args => widget.args ?? ModalRoute.of(context)?.settings.arguments;

  /// Lấy arguments theo kiểu dữ liệu cụ thể (type-safe)
  T? getArgs<T>() {
    final currentArgs = args;
    if (currentArgs is T) return currentArgs;
    return null;
  }

  bool get enableListenBuilderLoading   => true;
  bool get enableListenBuilderError     => true;

  bool get viewIsLoading => bloc.viewState.state is ViewStateLoading;
  bool get viewIsFailure => bloc.viewState.state is ViewStateFailure;
  bool get viewIsSuccess => bloc.viewState.state is ViewStateSuccess;

  void emitEvent(Object event) {
    if (!context.mounted) return;
    context.read<B>().add(event);
  }

  @override
  void initState() {
    super.initState();
    bloc  = context.read<B>();
    state = (bloc as BlocBase<S>).state;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_isArgsInitialized) {
      _isArgsInitialized = true;
      onInitArgs(args);
    }
  }

  /// Hook tự động gọi 1 lần khi màn hình đã sẵn sàng và nhận được arguments.
  /// Subclass có thể override hàm này để chuyển args thành event gửi vào BLoC.
  void onInitArgs(Object? args) {}

  Widget buildLoadingView() => const WidgetWait();

  Widget buildFailureView(BuildContext context, [ViewStateFailure? error]) {
    final defaultMessage = context.coreMessage.unknownError;
    return Center(child: Text(error?.message ?? defaultMessage));
  }

  Widget buildSuccessView();

  @override
  @nonVirtual
  void setState(VoidCallback fn) {
    throw UnsupportedError('To ensure consistency across the codebase, '
        '`setState` should no longer be used. All state management and '
        'UI updates must be handled through BLoC.');
  }

  Widget _wrapWithSuccessScaffold(Widget child) {
    final successWidget = buildSuccessView();
    if (successWidget is Scaffold) {
      return successWidget.copyWith(body: Center(child: child));
    }
    return Center(child: child);
  }

  @override
  @nonVirtual
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => FocusManager.instance.primaryFocus?.unfocus(),
      behavior: HitTestBehavior.opaque,
      child: _buildContent,
    );
  }

  Widget get _buildContent {
    return BlocBuilder<BlocBase<S>, S>(
      bloc: bloc as BlocBase<S>,
      builder: (context, blocState) {
        state = blocState;

        return BlocConsumer<ViewStateBloc, ViewStatusState>(
          bloc: bloc.viewState,
          listener: (context, viewState) {
            if (viewState is ViewStateFailure) {
              // Tự động show SnackBar nếu lỗi
            }
          },
          builder: (context, viewState) {
            return switch (viewState) {
              ViewStateLoading() => enableListenBuilderLoading
                  ? _wrapWithSuccessScaffold(buildLoadingView())
                  : buildSuccessView(),
              ViewStateSuccess() => buildSuccessView(),
              ViewStateFailure(code: var code, message: var msg) => Builder(
                  builder: (_) {
                    return enableListenBuilderError
                        ? _wrapWithSuccessScaffold(buildFailureView(context, ViewStateFailure(code, msg)))
                        : buildSuccessView();
                  }
              ),
            };
          },
        );
      }
    );
  }
}
