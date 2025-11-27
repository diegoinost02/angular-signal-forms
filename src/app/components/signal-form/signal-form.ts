import { Component, computed, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { debounce, disabled, email, Field, form, pattern, required, validate, validateAsync, validateHttp } from '@angular/forms/signals';
import { of } from 'rxjs';

@Component({
  selector: 'app-signal-form',
  imports: [Field],
  templateUrl: './signal-form.html',
  styleUrl: './signal-form.css',
})
export class SignalForm {
  
  private credentials = signal({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    isBusiness: false,
    companyName: '',
    address: {
      street: '',
      city: '',
      zip: '',
    }
  });

  protected readonly credentialsForm = form(this.credentials, (credentials) => {
    required(credentials.name, {
      message: 'El nombre es requerido',
    });
    required(credentials.username, {
      message: 'El nombre de usuario es requerido',
    });
    required(credentials.email, {
      message: 'El email es requerido',
    });
    required(credentials.password, {
      message: 'La contraseña es requerida',
    });
    required(credentials.confirmPassword, {
      message: 'Confirmar contraseña es requerida',
    });

    required(credentials.companyName, {
      when: ({ valueOf }) => valueOf(credentials.isBusiness),
      message: 'El nombre de la empresa es requerido',
    });
    
    disabled(credentials.companyName, ({ valueOf }) => !valueOf(credentials.isBusiness));

    email(credentials.email, {
      message: 'Formato de email inválido',
    });

    pattern(credentials.name, /^[a-zA-Z]+$/i, {
      message: 'Solo caracteres alfabéticos',
    });

    validate(credentials.confirmPassword, ({ value, valueOf }) => {
      const confirmPassword = value();
      const password = valueOf(credentials.password);
      if (confirmPassword !== password) {
        return {
          kind: 'passwordMismatch',
          message: 'Las contraseñas no coinciden',
        };
      }
      return null;
    });

    debounce(credentials.username, 300);

    // validación asincrónica con validateHttp
    // validateHttp(credentials.username, {
    //   request: ({ value }) => `/api/check-username?username=${value()}`,
    //   onSuccess: (response: any) => {
    //     if (response.taken) {
    //       return {
    //         kind: 'usernameTaken',
    //         message: 'El nombre de usuario ya está en uso',
    //       };
    //     }
    //     return null;
    //   },
    //   onError: (error) => ({
    //     kind: 'networkError',
    //     message: 'No se pudo verificar la disponibilidad del nombre de usuario',
    //   }),
    // });

    // validación asincrónica con validateAsync
    // validateAsync(credentials.username, {
    //   params: ({ value }) => {
    //     const val = value();
    //     if (!val) return undefined;
    //     return val;
    //   },
    //   factory: (username) => {
    //     return rxResource({
    //       params: () => ({ username: username() }),
    //       stream: ({ params }) => {
    //         return of(params.username !== 'takenUsername'); // Simula una respuesta HTTP devolviendo un Observable booleano
    //       },
    //     });
    //   },
    //   onSuccess: (result: boolean) => {
    //     if (!result) {
    //       return {
    //         kind: 'usernameTaken',
    //         message: 'El nombre de usuario ya está en uso',
    //       };
    //     }
    //     return null;
    //   },
    //   onError: (error) => {
    //     return {
    //       kind: 'serverError',
    //       message: 'No se pudo verificar la disponibilidad del nombre de usuario',
    //     };
    //   }
    // });

  });

  passwordStrength = computed(() => {
    const password = this.credentialsForm.password().value();
    if (password.length < 8) return 'weak';
    if (password.length < 12) return 'medium';
    return 'strong';
  })

  onSubmit(event: Event) {
    event.preventDefault();

    if (this.credentialsForm().pending()) {
      console.log('Waiting for validation...');
      return;
    }

    if (this.credentialsForm().invalid()) {
      console.log('Form is invalid');
      return;
    }

    console.log('Form submitted', this.credentialsForm().value());
  }
}
