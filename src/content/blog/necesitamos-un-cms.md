---
title: "¿De verdad necesitamos un CMS para servir una página web?"
summary: "La web que ve el público puede ser un puñado de archivos estáticos. El CMS, la base de datos y el framework se quedan detrás, donde no hay que defenderlos de todo Internet."
date: 2026-11-26
tags: [web, ssg, seguridad]
---

Con la que está cayendo, vulnerabilidades de día cero por todas partes, hackeo
autónomo asistido por IA y problemas de seguridad de todo tipo, yo ya me
pregunto si necesitamos un CMS de por medio para servir una página web moderna.

Hace años que se trabaja con el paradigma JAMstack, priorizando páginas web con
pocas o ninguna necesidad de procesamiento dinámico en el servidor, sirviendo un
bundle de HTML, CSS y JavaScript y dejando que el navegador web se ponga a
trabajar.

## Volver a los orígenes

Es un poco volver a los orígenes. Una página web es un puñado de archivos en un
directorio servidos por un Apache o un Nginx. El servidor se limita a servir
archivos. No hay lógica de aplicación ejecutándose en el servidor. No hay base
de datos.

Es una simplicidad que resulta refrescante en estos tiempos de frameworks e
historias. Y tiene unas ventajas muy grandes en cuanto a la superficie de ataque.
No hay un panel de administración al que intentar acceder, consultas a una base
de datos que manipular ni privilegios de aplicación que escalar. La web es
totalmente estática.

Esto no quiere decir que sea invulnerable. Seguimos teniendo un servidor web, un
sistema operativo, dependencias, código JavaScript que se ejecuta en el navegador
y una infraestructura de despliegue que proteger. Pero hemos eliminado buena
parte de la superficie de ataque que tendría una web equivalente construida
sobre un CMS tradicional.

## No todo son ventajas

Tiene sus desventajas. Necesitas construir la web de alguna manera y
probablemente la peor sea usar HTML escrito a mano.

Lo ideal es usar algo como Astro. Tener toda la ergonomía y la capacidad de
reutilización que nos ofrecen las herramientas modernas sin tener que enviar un
framework entero al navegador del usuario.

Pero necesitas un pipeline. Tienes que compilar la web y desplegarla cada vez
que cambia su contenido. Y ese pipeline es también algo que tienes que proteger,
aunque con la ventaja de que no necesitas exponerlo al público.

Y no sirve para cualquier web. Si quieres montar un ecommerce o una aplicación
compleja, con datos persistentes o compartidos entre usuarios, la cosa se puede
complicar tanto que no valga la pena intentar perseguir este paradigma en su
forma más pura.

Pero para una web informativa, un periódico online (sobre todo si tu publicidad
viene de un proveedor como Google AdSense), la web de un evento, páginas
personales (como esta) y muchas otras opciones, permite tener todas las ventajas
de la «old web» sin sacrificar prácticamente nada de lo que se espera de un site
moderno.

## ¿Y si necesitamos un CMS?

Como todo, es cuestión de pros y contras, de equilibrar las necesidades del
proyecto.

Por ejemplo, un compromiso puede ser tener, sí, un CMS. Y no servirlo al
público.

Usar el CMS como interfaz editorial, protegido con medidas adicionales como
listas blancas de IP, VPNs o soluciones de acceso Zero Trust. Y con lo que se
publica en el CMS, en cada cambio, construir y actualizar la página web.

De cara al público seguimos teniendo una web estática, con una superficie de
ataque muy reducida. Y el CMS está protegido con medidas que harían el acceso
incómodo o directamente inviable para el usuario final, pero que son
perfectamente razonables para un equipo editorial.

No hemos renunciado a la comodidad de tener un CMS. Simplemente hemos dejado de
exponerlo a todo Internet.

## Repensar lo que desplegamos

Quizá lo que necesitamos replantearnos no es cómo construimos las páginas web,
sino qué necesitamos realmente desplegar para servirlas.

Podemos tener un CMS, una base de datos, un framework y toda la complejidad que
necesitemos para construir una web sin que nada de eso tenga que estar presente
en el entorno que servimos al público.

La complejidad necesaria para producir una página web no tiene por qué ser la
misma que la necesaria para consumirla.

Y cada componente que no exponemos públicamente es un componente que no tenemos
que defender públicamente.
