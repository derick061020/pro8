<template>
  <div class="favicon-upload">
    <div class="favicon-preview-wrapper">
      <div class="favicon-preview" aria-live="polite">
        <img v-if="faviconUrl" :src="faviconUrl" alt="Vista previa del favicon" />
        <span v-else aria-label="Sin favicon configurado">Sin favicon</span>
        <div class="overlay">
          <el-button
            type="primary"
            size="small"
            class="change-btn"
            :loading="loading"
            :disabled="loading"
            @click="openPicker"
          >
            {{ faviconUrl ? 'Cambiar Favicon' : 'Subir Favicon' }}
          </el-button>
        </div>
      </div>
      <input ref="file" class="d-none" type="file" accept=".ico,.png,.jpg,.jpeg,.svg,image/x-icon,image/png,image/jpeg,image/svg+xml" @change="upload">
      <small class="favicon-help form-control-feedback text-muted mt-2 d-block">
        Se recomienda una imagen .ico, .png o .svg de 32x32px o 64x64px con fondo transparente.
      </small>
    </div>
  </div>
</template>

<script>
const allowedExtensions = ['ico', 'png', 'jpg', 'jpeg', 'svg'];

export default {
  props: {
    initialUrl: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      faviconUrl: this.initialUrl,
      loading: false,
    };
  },
  methods: {
    openPicker() {
      this.$refs.file.click();
    },
    upload(event) {
      const file = event.target.files[0];
      if (!file) return;

      const extension = file.name.split('.').pop().toLowerCase();
      if (!allowedExtensions.includes(extension)) {
        this.$message.error('Selecciona un archivo ICO, PNG, JPG o SVG.');
        event.target.value = '';
        return;
      }

      const payload = new FormData();
      payload.append('favicon', file);
      this.loading = true;

      this.$http.post('/configurations/favicon', payload)
        .then(({ data }) => {
          this.faviconUrl = data.favicon_url;
          this.$message.success(data.message);
        })
        .catch((error) => this.axiosError(error))
        .finally(() => {
          this.loading = false;
          event.target.value = '';
        });
    },
  },
};
</script>

<style scoped>
.favicon-upload {
  display: flex;
  align-items: center;
  flex-direction: row-reverse;
  gap: 1rem;
  justify-content: space-between;
}

.favicon-preview-wrapper {
  display: flex;
  flex: 0 0 calc(50% - 0.5rem);
  flex-direction: column;
}

.favicon-preview {
  align-self: center;
  align-items: center;
  background: repeating-conic-gradient(#f1f1f1 0 25%, #fff 0 50%) 50% / 14px 14px;
  border: 1px solid #cfd8e6;
  display: flex;
  flex: 0 0 128px;
  height: 128px;
  justify-content: center;
  overflow: hidden;
  position: relative;
  width: 128px;
}

.favicon-preview img {
  height: 104px;
  object-fit: contain;
  width: 104px;
}

.favicon-preview span {
  color: #909399;
  font-size: 11px;
  text-align: center;
}

.favicon-help {
  text-align: left;
}

.overlay {
  align-items: center;
  background-color: rgb(255 255 255 / 70%);
  display: flex;
  inset: 0;
  justify-content: center;
  opacity: 0;
  position: absolute;
  transition: opacity 0.3s ease;
}

.favicon-preview:hover .overlay,
.favicon-preview:focus-within .overlay {
  opacity: 1;
}

@media (max-width: 575.98px) {
  .favicon-upload {
    align-items: flex-start;
    flex-direction: column;
  }

  .favicon-preview-wrapper {
    flex-basis: auto;
    width: 100%;
  }

  .favicon-preview {
    align-self: flex-start;
  }

  .favicon-preview {
    flex-basis: 88px;
    height: 88px;
    width: 88px;
  }

  .favicon-preview img {
    height: 72px;
    width: 72px;
  }
}
</style>
