import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = 'Ocurrió un problema inesperado al cargar tus datos.';
    if (error.message.toLowerCase().includes('quota exceeded')) {
      message =
        'Se alcanzó el límite diario de sincronización en la nube. Tu progreso sigue guardado localmente y el límite se restablece mañana.';
    } else if (error.message.includes('Missing or insufficient permissions')) {
      message =
        'No tienes permisos para acceder a ese registro. Verifica que tu sesión de Google siga activa.';
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Forja 5D ErrorBoundary:', error, info);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0E1012] text-[#F2F4F7] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#2A3038] bg-[#16191D] p-6 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#2A1D1B] text-[#F87171] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold uppercase tracking-wide">
              Algo interrumpió la pantalla
            </h1>
            <p className="text-sm text-[#9AA4B2] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[48px] rounded-xl bg-[#B8F02E] text-[#0E1012] font-semibold flex items-center justify-center gap-2 hover:bg-[#c5f452] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
