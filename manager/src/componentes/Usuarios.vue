<script setup>
import { ref, onMounted } from 'vue'
import { api, hace } from '../api.js'

const props = defineProps({ yo: Object })

const usuarios = ref([])
const error = ref('')
const correo = ref('')
const nombre = ref('')
const rol = ref('editor')
// Acotar a unas apps: ninguna marcada = todas (ver migración 0006 del hub).
const apps = ref([])
const alcance = ref([])
const enlace = ref(null)
const confirmando = ref(null)
const copiado = ref(false)

async function carga() {
  try {
    usuarios.value = (await api.get('/v1/usuarios')).usuarios
    if (!apps.value.length) apps.value = (await api.get('/v1/apps')).apps
    error.value = ''
  } catch (e) {
    error.value = e.message
  }
}

async function invita() {
  try {
    const u = await api.post('/v1/usuarios', { correo: correo.value, nombre: nombre.value, rol: rol.value, apps: alcance.value })
    enlace.value = { correo: u.correo, enlace: u.enlace, envio: u.envio }
    correo.value = ''
    nombre.value = ''
    await carga()
  } catch (e) {
    error.value = e.message
  }
}

async function reinvita(u) {
  try {
    const d = await api.post(`/v1/usuarios/${u.id}/invitacion`)
    enlace.value = { correo: u.correo, enlace: d.enlace, envio: d.envio }
    await carga()
  } catch (e) {
    error.value = e.message
  }
}

async function borra(u) {
  if (confirmando.value !== u.id) {
    confirmando.value = u.id
    setTimeout(() => (confirmando.value === u.id ? (confirmando.value = null) : null), 4000)
    return
  }
  await api.del(`/v1/usuarios/${u.id}`)
  await carga()
}

async function copia() {
  try {
    await navigator.clipboard.writeText(enlace.value.enlace)
    copiado.value = true
    setTimeout(() => (copiado.value = false), 2000)
  } catch { /* el enlace está a la vista */ }
}

onMounted(carga)
</script>

<template>
  <div class="cabecera-seccion"><h2>Usuarios</h2></div>
  <p v-if="error" class="aviso">{{ error }}</p>

  <div v-if="enlace" class="exito">
    <!-- Con correo de salida (Organización), el enlace ya le llegó; se enseña
         igual, por si no le llega o hay que dárselo en mano. -->
    <template v-if="enlace.envio?.enviado">
      Le mandamos el enlace por correo a <strong>{{ enlace.correo }}</strong>. Por si
      no le llega, aquí está: sirve una vez y vence en 7 días.
    </template>
    <template v-else>
      <span v-if="enlace.envio" class="aviso" style="display: block; margin-bottom: 8px">
        El correo no salió ({{ enlace.envio.detalle || enlace.envio.error }}). Revisa el
        correo de salida en <a href="#/panel/organizacion">Organización</a>; mientras,
        compártele el enlace.
      </span>
      Enlace para <strong>{{ enlace.correo }}</strong>. Mándaselo por donde quieras:
      con él pone su propia clave. Sirve una vez y vence en 7 días.
    </template>
    <div class="secreto">{{ enlace.enlace }}</div>
    <div style="display: flex; gap: 8px; margin-top: 10px">
      <button class="boton chico" @click="copia">{{ copiado ? 'Copiado' : 'Copiar' }}</button>
      <button class="boton suave chico" @click="enlace = null">Listo</button>
    </div>
  </div>

  <div class="tarjeta" style="margin-bottom: 20px">
    <h3>Invitar a alguien</h3>
    <p class="apagado">
      Si la organización tiene correo de salida (en
      <a href="#/panel/organizacion">Organización</a>), le llega el enlace por
      correo; si no, te lo da a ti y tú se lo pasas. Tú nunca ves su clave.
    </p>
    <div style="display: grid; gap: 0 14px; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); max-width: 680px">
      <div><label>Correo</label><input v-model="correo" type="email" /></div>
      <div><label>Nombre</label><input v-model="nombre" /></div>
      <div>
        <label>Rol</label>
        <select v-model="rol">
          <option value="editor">Editor: publica y mira</option>
          <option value="admin">Administrador: además usuarios y llaves</option>
        </select>
      </div>
    </div>
    <label>Apps <span class="apagado">(ninguna marcada = todas; con alguna, administra solo esas y no ve usuarios ni la organización)</span></label>
    <div style="display: flex; flex-wrap: wrap; gap: 4px 16px">
      <label v-for="a in apps" :key="a.slug" style="display: flex; gap: 6px; align-items: center; font-weight: 400; margin: 0">
        <input type="checkbox" :value="a.slug" v-model="alcance" style="width: auto" />
        <code>{{ a.slug }}</code>
      </label>
    </div>
    <button class="boton" style="margin-top: 14px" :disabled="!correo" @click="invita">Invitar</button>
  </div>

  <table class="tarjetas">
    <thead><tr><th>Correo</th><th>Nombre</th><th>Rol</th><th>Apps</th><th>Estado</th><th></th></tr></thead>
    <tbody>
      <tr v-for="u in usuarios" :key="u.id">
        <td data-t="Correo">{{ u.correo }}</td>
        <td data-t="Nombre">{{ u.nombre }}</td>
        <td data-t="Rol" class="apagado">{{ u.rol }}</td>
        <td data-t="Apps" class="apagado" style="font-size: 13px">{{ (u.apps || []).length ? u.apps.join(', ') : 'todas' }}</td>
        <td data-t="Estado" class="apagado" style="font-size: 13px">
          <template v-if="u.activo">entró {{ hace(u.ultimo_acceso) }}</template>
          <template v-else>invitado, sin entrar todavía</template>
        </td>
        <td style="white-space: nowrap">
          <button class="boton chico suave" @click="reinvita(u)">{{ u.activo ? 'Enlace para clave nueva' : 'Otro enlace' }}</button>
          <button
            v-if="u.id !== props.yo.id"
            class="boton chico"
            :class="confirmando === u.id ? 'peligro' : 'suave'"
            style="margin-left: 6px"
            @click="borra(u)"
          >
            {{ confirmando === u.id ? '¿Seguro?' : 'Quitar' }}
          </button>
        </td>
      </tr>
    </tbody>
  </table>
</template>
