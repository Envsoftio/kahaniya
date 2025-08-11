<template>
  <div class="min-h-[60vh] grid place-items-center">
    <div class="text-center">
      <h1 class="text-3xl md:text-4xl font-bold tracking-tight">Redirecting...</h1>
      <p class="mt-2 text-gray-600">Taking you to the right place.</p>
    </div>
  </div>
  </template>
  <script setup>
  definePageMeta({ middleware: ['require-auth'] })
  </script>