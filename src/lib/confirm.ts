import { Alert, Platform } from 'react-native';

type ConfirmRequest = {
  title: string;
  message: string;
  confirmLabel: string;
  resolve: (ok: boolean) => void;
};

// <ConfirmHost /> (en el layout raíz) se registra aquí para mostrar la ventana personalizada.
let host: ((request: ConfirmRequest) => void) | null = null;

export function registerConfirmHost(handler: (request: ConfirmRequest) => void) {
  host = handler;
  return () => {
    if (host === handler) host = null;
  };
}

export type { ConfirmRequest };

/** Pregunta "¿seguro?" y devuelve true si la persona acepta. */
export function confirmAction(title: string, message: string, confirmLabel = 'Borrar'): Promise<boolean> {
  if (host) {
    const show = host;
    return new Promise((resolve) => show({ title, message, confirmLabel, resolve }));
  }

  // Respaldo si la ventana personalizada no está montada.
  if (Platform.OS === 'web') {
    return Promise.resolve(typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
