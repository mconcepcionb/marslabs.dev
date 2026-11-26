---
title: Este site se mide a sí mismo
summary: "Tres cifras que se actualizan solas: páginas generadas, peso medio del HTML y CLS medido en un navegador real. Ninguna está puesta a mano."
date: 2026-09-16
tags: [web, ssg, medicion]
---

Cuando un sitio promete que mide todo, lo primero que tiene que medir es él
mismo. Este site lo hace: los números del home son mediciones de esta misma
página, no estimaciones. Y no están puestos a mano: salen de cada build.

## Cómo se mide

Con cada build se registran tres cosas. Cuántas páginas se generan y en cuánto
tiempo, según el propio build. Cuánto pesa de media el HTML de cada página. Y
cuánto se mueve la página al cargar, medido en un navegador real.

Los valores se actualizan solos. Si cambia el contenido, cambian las métricas con
él. No hay una tabla que alguien recuerde mantener al día, ni un número que se
haya quedado viejo en un rincón.

## Qué dice ahora

El site genera todas sus páginas en poco más de un segundo, cada página pesa
alrededor de 10 KB y no se mueve al cargar. Son datos verificables: se pueden
mirar con las herramientas del navegador mientras se está leyendo esto.

## La regla

Medir lo propio antes que lo ajeno es la mejor defensa de un método. Si la
herramienta no puede medirse a sí misma, ¿por qué confiar en lo que dice de lo
demás?
