@php
    $footerSocials = array_filter([
        'Facebook' => $information->link_facebook,
        'X' => $information->link_twitter,
        'TikTok' => $information->link_tiktok,
        'Instagram' => $information->link_instagram,
    ]);
    $footerHasContact = $information->information_contact_phone || $information->information_contact_address || $information->information_contact_email;
@endphp
<div class="footer-middle rest-footer">
    <div class="container">
        <div class="rest-footer-grid">
            @if($footerHasContact)
            <section class="rest-footer-col">
                <h4 class="widget-title">Contáctanos</h4>
                <ul class="rest-footer-list">
                    @if($information->information_contact_phone)
                    <li>
                        <a href="tel:{{ preg_replace('/[^0-9+]/', '', $information->information_contact_phone) }}" class="rest-footer-item">
                            <span class="rest-footer-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2"/></svg></span>
                            <span>{{ $information->information_contact_phone }}</span>
                        </a>
                    </li>
                    @endif
                    @if($information->information_contact_email)
                    <li>
                        <a href="mailto:{{ $information->information_contact_email }}" class="rest-footer-item">
                            <span class="rest-footer-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z"/><path d="M3 7l9 6l9 -6"/></svg></span>
                            <span>{{ $information->information_contact_email }}</span>
                        </a>
                    </li>
                    @endif
                    @if($information->information_contact_address)
                    <li>
                        <span class="rest-footer-item">
                            <span class="rest-footer-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/></svg></span>
                            <span>{{ $information->information_contact_address }}</span>
                        </span>
                    </li>
                    @endif
                </ul>
            </section>
            @endif
            <section class="rest-footer-col">
                <h4 class="widget-title">Enlaces de interés</h4>
                <ul class="rest-footer-list">
                    <li><a href="{{ route("tenant.restaurant.menu") }}" class="rest-footer-item">Inicio</a></li>
                    <li><a href="{{ route('restaurant.detail.cart') }}" class="rest-footer-item">Ver carrito</a></li>
                    @guest
                    <li><a href="{{route('tenant_ecommerce_login')}}" class="rest-footer-item login-link">Iniciar sesión</a></li>
                    @else
                    <li><a role="menuitem" href="{{ route('logout') }}" class="rest-footer-item" onclick="event.preventDefault(); document.getElementById('logout-form').submit();">Salir</a></li>
                    @endguest
                </ul>
                @auth
                <form id="logout-form" action="{{ route('logout') }}" method="POST" style="display: none;">
                    @csrf
                </form>
                @endauth
            </section>
            @if(count($footerSocials))
            <section class="rest-footer-col">
                <h4 class="widget-title">Redes sociales</h4>
                <div class="rest-footer-social">
                    @foreach($footerSocials as $network => $link)
                    <a href="{{ $link }}" target="_blank" rel="noopener" aria-label="{{ $network }}" title="{{ $network }}">
                        @if($network === 'Facebook')
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v4h3v7h4v-7h3l1 -4h-4v-2a1 1 0 0 1 1 -1h3v-4h-3a5 5 0 0 0 -5 5v2h-3"/></svg>
                        @elseif($network === 'X')
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l11.733 16h4.267l-11.733 -16z"/><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"/></svg>
                        @elseif($network === 'TikTok')
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 7.917v4.034a9.948 9.948 0 0 1 -5 -1.951v4.5a6.5 6.5 0 1 1 -8 -6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917z"/></svg>
                        @else
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8a4 4 0 0 1 4 -4h8a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4z"/><path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M16.5 7.5v.01"/></svg>
                        @endif
                    </a>
                    @endforeach
                </div>
            </section>
            @endif
        </div>
    </div>
</div>

<div class="container rest-footer-bottom">
    <p class="copy-text">&copy; {{ date('Y') }} {{ $company->name }}. Todos los derechos reservados.</p>
    <img src="{{ asset('porto-ecommerce/assets/images/payments.svg') }}" alt="Medios de pago" class="rest-footer-payments">
</div>

<div class="modal fade" id="moda-succes-add-product" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel"
    aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-body">
                <div class="alert alert-success" role="alert">
                    <i class="icon-ok"></i> Tu producto se agregó al carrito
                </div>
                <div class="row">
                    <div id="product_added_image" class="col-md-4">
                    </div>
                    <!-- Esta parte es del agregar el producto al carrito -->
                    <div class="col-md-8">
                        <div id="product_added" class="product-single-details-restaurant">
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <a href="{{ route('restaurant.detail.cart') }}" class="btn btn-primary text-white">Ir a Carrito</a>
                <button type="button" class="btn btn-warning" data-dismiss="modal">Seguir Comprando</button>
            </div>
        </div>
    </div>
</div>


<div class="modal fade" id="modal-already-product" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel"
    aria-hidden="true">
    <div class="modal-dialog" role="document">
        <div class="modal-content">
            <div class="modal-body">
                <div style="font-size: 1em;" class="alert alert-warning" role="alert">
                <i class="fas fa-exclamation"></i> Tu Producto ya está agregado al carrito.
                </div>
            </div>
            <div class="modal-footer">
                <a href="{{ route('restaurant.detail.cart') }}" class="btn btn-primary text-white">Ir al Carrito</a>
                <button type="button" class="btn btn-warning" data-dismiss="modal">Seguir Comprando</button>
            </div>
        </div>
    </div>
</div>

<div class="modal fade" id="login_register_modal" tabindex="-1" role="dialog" aria-labelledby="exampleModalLabel"
    aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-centered" role="document">
        <div class="modal-content auth-modal">
            <button type="button" class="auth-modal__close" data-dismiss="modal" aria-label="Cerrar">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
            <div id="tony" class="modal-body-restaurant">
                    <div class="contenedor-form" id="contenedor-form">
                        <div class="auth-switch">
                            <button type="button" class="auth-switch__tab" data-auth-view="login">Iniciar sesión</button>
                            <button type="button" class="auth-switch__tab" data-auth-view="register">Crear cuenta</button>
                        </div>
                        <!-- contenedor de login -->
                         <!-- <div class="contenedor-column-form"> -->
                        <div id="first-column" class="first-column">
                        <form action="#" id="form_login" class="iniciar-sesion" data-login-url="{{ route('tenant_ecommerce_login') }}">
                                <h4 class="title mb-2">Iniciar sesión</h4>
                                <div id="msg_login" class="alert alert-danger" role="alert" style="display:none;" aria-live="polite">
                                    Usuario o Contraseña Incorrectos.
                                </div>
                                <div class="form-group">
                                    <label for="email">Correo electrónico:</label>
                                    <input type="email" required autocomplete="email" class="form-control" id="email"
                                        placeholder="Ingrese su correo" name="email">
                                </div>
                                <div class="form-group">
                                    <label for="pwd">Contraseña:</label>
                                    <input type="password" required autocomplete="current-password" class="form-control" id="pwd"
                                        placeholder="Ingrese su contraseña" name="password">
                                </div>
                                <button type="submit" class="btn btn-primary">Ingresar</button>
                            </form>
                        </div>
                        <!-- contenedor de registro -->
                        <div id="second-column" class="second-column">
                        <form autocomplete="off" action="#" id="form_register" class="registrarse" data-register-url="{{ route('tenant_ecommerce_store_user') }}">
                                <h4 class="title mb-2">Nuevo Registro</h4>
                                <div id="msg_register" class="alert alert-danger" role="alert" style="display:none;" aria-live="polite">
                                    <p id="msg_register_p" style="margin:0;"></p>
                                </div>
                                <div class="form-group">
                                    <label for="name_reg">Nombres:</label>
                                    <input type="text" required autocomplete="off" class="form-control" id="name_reg"
                                        placeholder="Ingrese sus nombres" name="name">
                                </div>
                                <div class="form-group">
                                    <label for="ruc_reg">RUC/DNI:</label>
                                    <input type="text" required autocomplete="off" inputmode="numeric" maxlength="11" class="form-control" id="ruc_reg"
                                        placeholder="Ingrese su RUC o DNI" name="ruc">
                                </div>
                                <div class="form-group">
                                    <label for="email_reg">Correo electrónico:</label>
                                    <input type="email" required autocomplete="email" class="form-control" id="email_reg"
                                        placeholder="Ingrese su correo" name="email">
                                </div>
                                <div class="form-group">
                                    <label for="pwd_reg">Contraseña:</label>
                                    <input type="password" required autocomplete="new-password" class="form-control" id="pwd_reg"
                                        placeholder="Ingrese contraseña" name="pswd">
                                </div>
                                <div class="form-group">
                                    <label for="pwd_repeat_reg">Repita la contraseña:</label>
                                    <input type="password" required autocomplete="new-password" class="form-control"
                                        id="pwd_repeat_reg" placeholder="Repita contraseña" name="pswd_rpt">
                                </div>
                                <button type="submit" class="btn btn-primary">Registrarse</button>
                            </form>
                        </div>
                        <!-- </div> -->
                        <!-- contenedor overlay -->
                        <div class="terceary-column">
                            <div class="contenedor-iniciar-sesion">
                                <h3>Hola!</h3>
                                <p>Por favor ingrese sus datos para registrarse</p>
                                <button id="iniciar-sesion" class="btn-iniciar-sesion">Iniciar Sesión</button>
                            </div>
                            <div class="contenedor-registro">
                                <h3>Bienvenido!</h3>
                                <p>Por favor ingrese sus credenciales para iniciar sesión</p>
                                <button id="registrarse" class="btn-registrarse">Registrarse!</button>
                            </div>
                        </div>
                    </div>
            </div>
        </div>
    </div>

</div>
<script>
// Animación y lógica de login/registro + set de color dinámico
document.addEventListener("DOMContentLoaded", () => {
    const formContainer = document.getElementById("contenedor-form");
    const btnLoginView = document.getElementById("iniciar-sesion");
    const btnRegisterView = document.getElementById("registrarse");
    if (formContainer && btnLoginView && btnRegisterView) {
        btnLoginView.addEventListener("click", () => {
            formContainer.classList.remove("active");
        });
        btnRegisterView.addEventListener("click", () => {
            formContainer.classList.add("active");
        });
        document.querySelectorAll("#login_register_modal .auth-switch__tab").forEach((tab) => {
            tab.addEventListener("click", () => {
                formContainer.classList.toggle("active", tab.dataset.authView === "register");
            });
        });
    }
});

function hexToHSL(hex) {
  let r = 0, g = 0, b = 0;

  if (hex.length === 4) {
    r = "0x" + hex[1] + hex[1];
    g = "0x" + hex[2] + hex[2];
    b = "0x" + hex[3] + hex[3];
  } else if (hex.length === 7) {
    r = "0x" + hex[1] + hex[2];
    g = "0x" + hex[3] + hex[4];
    b = "0x" + hex[5] + hex[6];
  }

  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b),
        min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0; // gris
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return [
    Math.round(h * 360),
    Math.round(s * 100) + "%",
    Math.round(l * 100) + "%"
  ];
}

// Fetch a Laravel
/*
fetch('/ecommerce/color-ecommerce')
  .then(response => response.json())
  .then(data => {
    console.log('Color ecommerce:', data.color);

    // Convertir el HEX recibido a HSL
    const hsl = hexToHSL(data.color);

    // Guardar en variables CSS globales
    document.documentElement.style.setProperty("--primary-h", hsl[0]);
    document.documentElement.style.setProperty("--primary-s", hsl[1]);
    document.documentElement.style.setProperty("--primary-l", hsl[2]);

  })
  .catch(error => console.error('Error obteniendo el color:', error));
*/
</script>
@push('scripts')
<script type="text/javascript">
    // Inicialización
    matchPassword();
    initAuthForms();

    function matchPassword() {
        const password = document.getElementById("pwd_reg");
        const confirmPassword = document.getElementById("pwd_repeat_reg");
        if (!password || !confirmPassword) return;
        function validatePassword() {
            if (password.value !== confirmPassword.value) {
                confirmPassword.setCustomValidity("El Password no coincide.");
            } else {
                confirmPassword.setCustomValidity('');
            }
        }
        password.addEventListener('change', validatePassword);
        confirmPassword.addEventListener('keyup', validatePassword);
    }

    function setLoading(btn, isLoading, textOriginal) {
        if (!btn) return;
        if (isLoading) {
            btn.dataset.originalText = textOriginal || btn.textContent;
            btn.textContent = 'Procesando...';
            btn.classList.add('is-loading');
            btn.setAttribute('disabled','disabled');
        } else {
            btn.textContent = btn.dataset.originalText || textOriginal || 'Enviar';
            btn.classList.remove('is-loading');
            btn.removeAttribute('disabled');
        }
    }

    function initAuthForms() {
        const loginForm = $('#form_login');
        const registerForm = $('#form_register');
        const msgLogin = $('#msg_login');
        const msgRegister = $('#msg_register');
        if (msgLogin.length) msgLogin.hide();
        if (msgRegister.length) msgRegister.hide();

        if (loginForm.length) {
            loginForm.on('submit', function(e){
                e.preventDefault();
                const btn = this.querySelector('button[type="submit"]');
                setLoading(btn, true, 'Ingresar');
                $.ajax({
                    type:'POST',
                    dataType:'JSON',
                    headers:{'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')},
                    url: $(this).data('login-url') || "{{route('tenant_ecommerce_login')}}",
                    data: $(this).serialize(),
                    success:function(data){
                        if (data.success) {
                            location.reload();
                        } else {
                            if (msgLogin.length) msgLogin.show();
                        }
                    },
                    error:function(err){
                        console.log(err);
                        if (msgLogin.length) msgLogin.show();
                    },
                    complete:function(){
                        setLoading(btn, false, 'Ingresar');
                    }
                });
            });
        }

        if (registerForm.length) {
            registerForm.on('submit', function(e){
                e.preventDefault();
                const btn = this.querySelector('button[type="submit"]');
                setLoading(btn, true, 'Registrarse');
                $.ajax({
                    type:'POST',
                    dataType:'JSON',
                    headers:{'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')},
                    url: $(this).data('register-url') || "{{route('tenant_ecommerce_store_user')}}",
                    data: $(this).serialize(),
                    success:function(data){
                        if (data.success) {
                            location.reload();
                        } else {
                            if (msgRegister.length) {
                                msgRegister.show();
                                $('#msg_register_p').text(data.message || 'Error en el registro');
                            }
                        }
                    },
                    error:function(err){
                        console.log(err);
                        if (msgRegister.length) {
                            msgRegister.show();
                            $('#msg_register_p').text('Ocurrió un error inesperado');
                        }
                    },
                    complete:function(){
                        setLoading(btn, false, 'Registrarse');
                    }
                });
            });
        }
    }
</script>
@endpush
