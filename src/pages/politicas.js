import Link from 'next/link';
import Navbar from '../../components/global/Navbar.js';
import Footer from '../../components/global/Footer.jsx';
import { FIRST_PURCHASE, SALE } from '../../lib/pricing.js';

// ─────────────────────────────────────────────────────────────────────────────
// DATOS DEL COMERCIO: completar antes de publicar. La Ley 1480 de 2011 (art. 50)
// exige mostrarlos en las ventas por internet. Lo que diga PENDIENTE se ve
// resaltado en la página para que no se olvide.
// ─────────────────────────────────────────────────────────────────────────────
const STORE = {
  nombreComercial: 'Pandoras Latam',
  razonSocial: 'PENDIENTE: titular',
  direccion: 'PENDIENTE: dirección',
  correo: 'PENDIENTE: correo',
  whatsapp: '+57 315 865 9218',
  horario: 'PENDIENTE: horario de atención',
};
const UPDATED = '9 de diciembre de 2026';

const pending = (value) =>
  value.includes('PENDIENTE') ? <mark className="rounded bg-[#fde9e8] px-1 text-[#a12a24]">{value}</mark> : value;

// Correo: enlace si ya existe, marca PENDIENTE si no
const Mail = () =>
  STORE.correo.includes('PENDIENTE') ? pending(STORE.correo) : (
    <a href={`mailto:${STORE.correo}`} className="text-humo-gold-dark underline underline-offset-2">{STORE.correo}</a>
  );

const SECTIONS = [
  { id: 'comercio', title: 'Información del comercio' },
  { id: 'terminos', title: 'Términos y condiciones' },
  { id: 'productos', title: 'Productos, originalidad y cuidado' },
  { id: 'precios-pagos', title: 'Precios y medios de pago' },
  { id: 'envios', title: 'Envíos y entregas' },
  { id: 'retracto', title: 'Derecho de retracto' },
  { id: 'garantias', title: 'Garantías, cambios y devoluciones' },
  { id: 'reversion', title: 'Reversión del pago' },
  { id: 'datos-personales', title: 'Tratamiento de datos personales' },
  { id: 'comunicaciones', title: 'Comunicaciones comerciales' },
  { id: 'pqr', title: 'Peticiones, quejas y reclamos' },
  { id: 'marco-legal', title: 'Marco legal' },
];

const LAWS = [
  ['Ley 1480 de 2011', 'Estatuto del Consumidor: información, garantías, retracto, reversión del pago y comercio electrónico.'],
  ['Decreto 1074 de 2015', 'Decreto Único Reglamentario del Sector Comercio, Industria y Turismo (incluye la reglamentación de garantías y de protección de datos).'],
  ['Ley 527 de 1999', 'Validez de los mensajes de datos y del comercio electrónico.'],
  ['Ley 1581 de 2012 y Decreto 1377 de 2013', 'Protección de datos personales (hábeas data).'],
  ['Ley 2300 de 2023', 'Horarios y frecuencia de los contactos comerciales a los consumidores.'],
];

function Section({ id, title, n, children }) {
  return (
    <section id={id} className="scroll-mt-48 border-t border-humo-line pt-8">
      <h2 className="font-heading text-lg text-humo-black md:text-xl">
        <span className="mr-2 text-humo-gold-dark">{n}.</span>
        {title}
      </h2>
      <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#444444] [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export default function PoliticasPage() {
  const n = (id) => SECTIONS.findIndex((s) => s.id === id) + 1;
  const title = (id) => SECTIONS.find((s) => s.id === id).title;
  const S = ({ id, children }) => <Section id={id} n={n(id)} title={title(id)}>{children}</Section>;

  return (
    <main className="min-h-screen bg-white text-humo-ink">
      <Navbar />

      <header className="border-b border-humo-line bg-humo-soft">
        <div className="mx-auto max-w-[1100px] px-4 py-10 md:px-10 md:py-14">
          <nav aria-label="Ruta" className="mb-3 text-xs text-humo-grey">
            <Link href="/" className="hover:text-humo-black">Inicio</Link>
            <span className="mx-2">/</span>
            <span className="text-humo-ink">Políticas</span>
          </nav>
          <h1 className="font-heading text-2xl uppercase tracking-wide text-humo-black md:text-[32px]">Políticas y marco legal</h1>
          <p className="mt-3 max-w-2xl text-sm text-humo-grey">
            Condiciones de compra, garantías y tratamiento de datos de {STORE.nombreComercial}, conforme a la normativa colombiana vigente.
          </p>
          <p className="mt-2 text-xs text-humo-grey">Última actualización: {UPDATED}</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1100px] grid-cols-1 gap-10 px-4 py-10 md:px-10 lg:grid-cols-[230px_1fr]">
        <nav aria-label="Contenido" className="lg:sticky lg:top-48 lg:self-start">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em]">Contenido</p>
          <ol className="space-y-2 text-[13px]">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-humo-grey hover:text-humo-black">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="min-w-0 space-y-10">
          <S id="comercio">
            <p>En cumplimiento del artículo 50 de la Ley 1480 de 2011, informamos los datos de quien vende a través de este sitio:</p>
            <dl className="divide-y divide-humo-line rounded-[5px] border border-humo-line">
              {[
                ['Nombre comercial', STORE.nombreComercial],
                ['Titular', STORE.razonSocial],
                ['Dirección', STORE.direccion],
                ['Correo electrónico', STORE.correo],
                ['WhatsApp', STORE.whatsapp],
                ['Horario de atención', STORE.horario],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                  <dt className="font-medium text-humo-ink">{k}</dt>
                  <dd className="break-words">{pending(v)}</dd>
                </div>
              ))}
            </dl>
          </S>

          <S id="terminos">
            <p>
              Al navegar este sitio y realizar un pedido aceptas estos términos. Los pedidos se arman en el carrito y se confirman
              por WhatsApp: el pedido solo queda en firme cuando confirmamos la disponibilidad, el valor del envío y el medio de pago,
              y recibimos el pago (o acordamos el pago contra entrega).
            </p>
            <ul>
              <li>La información que nos das debe ser veraz y completa; la usamos para facturar y entregar tu pedido.</li>
              <li>Las fotos son de referencia. El tamaño, la presentación y el precio vigentes son los de la ficha del producto.</li>
              <li>La disponibilidad puede cambiar. Si un producto se agota después de tu pedido, te ofreceremos otra opción o la devolución total de lo pagado.</li>
              <li>Las conversaciones y mensajes de datos por WhatsApp o correo electrónico tienen validez como prueba de la compra (Ley 527 de 1999).</li>
              <li>Podemos actualizar estas políticas; aplica la versión vigente al momento de tu compra.</li>
            </ul>
          </S>

          <S id="productos">
            <ul>
              <li>Vendemos pulseras, charms y joyería Pandora originales. No vendemos réplicas ni imitaciones.</li>
              <li>Cada pieza se entrega en su presentación original. Las fotos son de nuestras propias piezas; el color y el brillo pueden variar levemente según la pantalla.</li>
              <li>Las medidas (por ejemplo, el largo de una pulsera) se indican en la ficha de cada producto. Si tienes dudas sobre tu medida, escríbenos antes de comprar.</li>
              <li>Para cuidar tus piezas, guárdalas secas y por separado, y quítatelas antes de bañarte, nadar o aplicar cremas o perfume. Límpialas con un paño suave para joyería.</li>
              <li>Si tienes alergia a algún metal, revisa el material indicado en la descripción del producto antes de comprar.</li>
            </ul>
          </S>

          <S id="precios-pagos">
            <ul>
              <li>Los precios están en pesos colombianos (COP) e incluyen los impuestos que apliquen. El valor del envío no está incluido y se informa antes de confirmar.</li>
              <li>
                Medios de pago disponibles: <strong>transferencia bancaria</strong> (te enviamos los datos de la cuenta por WhatsApp al
                confirmar) y <strong>efectivo contra entrega</strong> (según la cobertura de la transportadora en tu ciudad).
                El pago con tarjeta todavía no está disponible.
              </li>
              <li>
                <strong>{SALE.label}:</strong> {SALE.period}, todos los productos (pulseras y charms) tienen un{' '}
                {Math.round(SALE.rate * 100)}% de descuento sobre su precio regular, ya aplicado en la tienda y sin código. El precio
                tachado es el precio regular vigente, que es el que se cobra fuera de la oferta. Al terminar el plazo los productos
                vuelven a su precio regular. No incluye el envío y no se acumula con el código de primera compra.
              </li>
              <li>
                <strong>Descuento de primera compra:</strong> con el código <strong>{FIRST_PURCHASE.code}</strong> obtienes un{' '}
                {Math.round(FIRST_PURCHASE.rate * 100)}% de descuento sobre el valor de los productos de tu primer pedido (no incluye
                el envío). Es válido una sola vez por cliente, se verifica con tus datos al confirmar por WhatsApp y no se acumula con
                otras promociones (por ejemplo, la oferta de temporada). Si el código se usa en un pedido que no es el primero, te informaremos el valor sin descuento antes
                de que confirmes.
              </li>
              <li>Nunca te pediremos contraseñas ni claves de tus cuentas. Verifica que los datos de pago lleguen desde nuestro WhatsApp oficial.</li>
            </ul>
          </S>

          <S id="envios">
            <ul>
              <li>Enviamos a todo Colombia a través de transportadoras. El valor y el tiempo de entrega dependen de la ciudad de destino y se informan antes de confirmar el pedido.</li>
              <li>Te compartiremos la guía de envío para que hagas seguimiento.</li>
              <li>Al recibir, revisa el paquete. Si llega abierto o con daños, déjalo anotado con la transportadora y escríbenos con fotos para gestionarlo.</li>
            </ul>
          </S>

          <S id="retracto">
            <p>
              El artículo 47 de la Ley 1480 de 2011 te permite retractarte de las compras a distancia dentro de los cinco (5) días
              hábiles siguientes a la entrega.
            </p>
            <p>
              Para hacerlo, escríbenos dentro de ese plazo y devuélvenos la pieza <strong>sin usar, en el mismo estado en que la
              recibiste y con su empaque original</strong>. Los costos de transporte de la devolución corren por tu cuenta y te
              reintegramos el valor pagado dentro de los treinta (30) días calendario siguientes a tu solicitud.
            </p>
          </S>

          <S id="garantias">
            <p>
              Todos los productos tienen la garantía legal de calidad, idoneidad y seguridad de los artículos 7 y siguientes de la
              Ley 1480 de 2011. Ninguna condición de estas políticas la limita. Aplica, por ejemplo, si:
            </p>
            <ul>
              <li>La pieza llega rota, con el broche o el cierre defectuoso, o con piedras o detalles sueltos.</li>
              <li>Recibes una pieza, medida o presentación diferente a la que pediste.</li>
              <li>Tienes dudas sobre la originalidad del producto.</li>
            </ul>
            <p>
              Para hacerla efectiva, escríbenos por WhatsApp o al correo <Mail /> con tu número de pedido, fotos o video del producto y del empaque.
              Responderemos dentro de los quince (15) días hábiles que prevé la ley y, según el caso, repararemos (por ejemplo, el
              broche), cambiaremos el producto o devolveremos el dinero. Si la garantía procede, nosotros asumimos el envío.
            </p>
            <p>
              <strong>Cambios de medida:</strong> si la pulsera no te queda, escríbenos dentro de los cinco (5) días hábiles
              siguientes a la entrega. Si la pieza está sin usar y con su empaque, revisamos el cambio por otra medida según
              disponibilidad. El envío de ese cambio corre por tu cuenta.
            </p>
          </S>

          <S id="reversion">
            <p>
              Si pagaste con un medio de pago electrónico, el artículo 51 de la Ley 1480 de 2011 te permite pedir la reversión del pago
              en caso de fraude, operación no solicitada, producto no recibido o producto que no corresponde a lo pedido o es defectuoso.
            </p>
            <p>
              Debes presentar la queja ante nosotros y, en el mismo plazo, solicitar la reversión al emisor de tu medio de pago dentro
              de los cinco (5) días hábiles siguientes a que conociste la situación o recibiste el producto, y devolver el producto
              cuando corresponda.
            </p>
          </S>

          <S id="datos-personales">
            <p>
              {pending(STORE.razonSocial)}, titular de{' '}
              {STORE.nombreComercial}, es responsable del tratamiento de los datos personales recogidos en este sitio, conforme a la
              Ley 1581 de 2012 y sus decretos reglamentarios.
            </p>
            <p><strong>Datos que recogemos:</strong> nombre, apellidos, cédula, teléfono, correo y dirección de entrega, y el número de celular de quienes se unen al club.</p>
            <p><strong>Para qué los usamos:</strong></p>
            <ul>
              <li>Gestionar, facturar y entregar tus pedidos, y atender garantías y reclamos.</li>
              <li>Compartir los datos estrictamente necesarios con la transportadora para la entrega.</li>
              <li>Enviarte novedades y promociones, solo si te uniste al club o lo autorizaste. Puedes retirarte cuando quieras.</li>
              <li>Cumplir obligaciones legales, contables y tributarias.</li>
            </ul>
            <p><strong>Tus derechos:</strong> conocer, actualizar y rectificar tus datos; pedir prueba de la autorización; ser informado del uso que les damos; revocar la autorización o pedir que los suprimamos; y presentar quejas ante la Superintendencia de Industria y Comercio.</p>
            <p>
              Para ejercerlos escríbenos al correo <Mail /> o al WhatsApp {pending(STORE.whatsapp)}. Atendemos las consultas en un máximo de diez
              (10) días hábiles y los reclamos en un máximo de quince (15) días hábiles.
            </p>
            <p>
              <strong>Datos guardados en tu dispositivo:</strong> el sitio guarda tu carrito en el navegador y, si lo marcas, tus datos de
              entrega (sin la cédula) para tu próxima compra. Puedes borrarlos desmarcando la opción o limpiando los datos del navegador.
            </p>
            <p>Al enviar tu pedido o unirte al club autorizas este tratamiento. No vendemos ni cedemos tus datos a terceros para fines comerciales.</p>
          </S>

          <S id="comunicaciones">
            <p>
              Según la Ley 2300 de 2023, solo te contactaremos con fines comerciales por los canales que autorizaste, de lunes a viernes
              entre 7:00 a. m. y 7:00 p. m. y los sábados entre 8:00 a. m. y 3:00 p. m., máximo una vez a la semana por cada canal.
              No enviamos mensajes comerciales domingos ni festivos. Los mensajes sobre un pedido en curso no son publicidad.
            </p>
          </S>

          <S id="pqr">
            <p>
              Puedes presentar peticiones, quejas o reclamos por WhatsApp ({pending(STORE.whatsapp)}) o al correo <Mail />,
              indicando tu nombre, cédula, número de pedido y la descripción de la situación. Responderemos dentro de los quince (15)
              días hábiles siguientes.
            </p>
            <p>
              Si no estás conforme con la respuesta, puedes acudir a la Superintendencia de Industria y Comercio en{' '}
              <a href="https://www.sic.gov.co" target="_blank" rel="noreferrer" className="text-humo-gold-dark underline underline-offset-2">www.sic.gov.co</a>.
            </p>
          </S>

          <S id="marco-legal">
            <p>Este sitio y las compras realizadas en él se rigen por las leyes de la República de Colombia, en especial:</p>
            <ul className="!list-none !pl-0">
              {LAWS.map(([law, desc]) => (
                <li key={law} className="rounded-[5px] border border-humo-line p-4 !pl-4">
                  <span className="block font-medium text-humo-ink">{law}</span>
                  <span className="text-[13px]">{desc}</span>
                </li>
              ))}
            </ul>
          </S>
        </article>
      </div>

      <Footer />
    </main>
  );
}
