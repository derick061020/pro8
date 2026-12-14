<template>
  <div>
    <img
      :src="imageUrl"
      alt="Vista previa"
      class="img-fluid img-thumbnail w-100 mb-3"
    />
    <input
      type="file"
      accept=".jpg,.jpeg,.png,.gif,.svg,.webp"
      @change="onGeneratePreview"
      ref="inputFile"
      class="hidden"
    />
    <small class="form-control-feedback text-muted">Se recomienda una imagen de 747 x 547px con fondo transparente en formato PNG o SVG (máximo 2 MB)</small>
    <el-button type="primary" class="w-100" @click="onShowFilePicker" :loading="loading" :disabled="loading"
      >Cambiar imagen de fondo</el-button
    >
  </div>
</template>

<script>
export default {
  props: {
    config: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      imageUrl: "",
      loading: false,
    };
  },
  mounted() {
    this.imageUrl = this.config.image;
  },
  methods: {
    onShowFilePicker() {
      this.$refs.inputFile.click();
    },
    onGeneratePreview(event) {
      const files = event.target.files;
      if (files.length > 0) {
        const image = files[0];
        const payload = new FormData();
        payload.append("image", image);
        this.loading = true;
        this.$http
          .post("/login-page/upload-bg-image", payload)
          .then((response) => {
            const fileReader = new FileReader();
            fileReader.addEventListener("load", () => {
              this.imageUrl = fileReader.result;
            });
            fileReader.readAsDataURL(image);
            this.$message({
              message: response.data.message,
              type: "success",
            });
          })
          .catch(error => {
            const data = error.response && error.response.data;
            const errors = data && (data.errors || (typeof data.message === 'object' && data.message) || data);
            const message = errors && errors.image && errors.image[0];
            const serverMessage = data && typeof data.message === 'string' && data.message;
            this.$message.error(message || serverMessage || 'No se pudo cargar la imagen. Inténtelo nuevamente.');
          })
          .finally(() => {
            this.loading = false;
            this.$refs.inputFile.value = '';
          });
      }
    },
  },
};
</script>
