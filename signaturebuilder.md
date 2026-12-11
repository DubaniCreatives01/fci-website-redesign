---
layout: null
permalink: /signaturebuilder
---
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>FCI Signature Builder</title>
  <style>
    body{margin:0;padding:24px;background:#eef2f2;font-family:Arial,Helvetica,sans-serif;color:#1f2d2d}
    .panel{max-width:650px;margin:0 auto 18px;padding:16px 20px;background:#fff6e5;border-left:5px solid #ff9f00;box-sizing:border-box}
    .panel h1{margin:0 0 8px;color:#003839;font-size:20px}
    .panel p{margin:6px 0;font-size:13px;line-height:20px}
    .form{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:650px;margin:0 auto 18px}
    label{font-size:12px;font-weight:bold;color:#557070}
    input{width:100%;margin-top:5px;padding:10px;border:1px solid #9bb5b5;border-radius:4px;box-sizing:border-box;font:14px Arial,Helvetica,sans-serif;color:#1f2d2d;background:#fff}
    .full{grid-column:1/-1}
    button{border:0;border-radius:4px;padding:11px 16px;background:#003839;color:#fff;font-weight:bold;cursor:pointer}
    button:hover{background:#00585a}
    .copy-help{max-width:650px;margin:0 auto 8px;font-size:13px;color:#557070}
    #copy-area{width:600px;max-width:calc(100vw - 48px);margin:0 auto;padding:24px;background:#fff;outline:2px dashed #9bb5b5;box-sizing:border-box}
    @media(max-width:680px){.form{grid-template-columns:1fr}.full{grid-column:auto}}
  </style>
</head>
<body>
  <section class="panel">
    <h1>FCI Signature Builder</h1>
    <p>Enter the team member’s details below. The FCI branding is built as Outlook-safe HTML so it does not depend on an image loading.</p>
    <p>This is the standard out-of-office version for everyday use. When finished, click inside the white signature, press <strong>Ctrl+A</strong>, then <strong>Ctrl+C</strong>, and paste into Outlook Automatic Replies.</p>
  </section>

  <form class="form" id="builder-form" onsubmit="return false">
    <label>Name
      <input id="name" value="Name Surname" autocomplete="name">
    </label>
    <label>Job title
      <input id="title" value="Job Title" autocomplete="organization-title">
    </label>
    <label>Out of office from
      <input id="start" value="[start date]">
    </label>
    <label>Expected return date
      <input id="return" value="[return date]">
    </label>
    <button class="full" id="copy-button" type="button">Copy signature</button>
  </form>

  <p class="copy-help">Preview and copy area:</p>
  <div id="copy-area" contenteditable="true" spellcheck="false">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;max-width:600px;font-family:Arial,Helvetica,sans-serif;">
      <tr>
        <td colspan="2" style="padding:0 0 16px;font-size:14px;line-height:21px;color:#1f2d2d;">
          Dear client/s,<br><br>
          Thank you for your email. I am currently out of the office from <strong id="preview-start">[start date]</strong> and expect to return on <strong id="preview-return">[return date]</strong>.<br>
          I will attend to your email as soon as possible upon my return. For urgent matters, kindly contact your relevant building manager using the contact details provided via WhatsApp.<br><br>
          Kind regards,<br><br>
          <strong id="preview-name" style="font-size:17px;line-height:22px;color:#003839;">Name Surname</strong><br>
          <span id="preview-title" style="font-size:13px;line-height:18px;color:#557070;">Job Title</span>
        </td>
      </tr>
      <tr>
        <td width="43%" style="padding:22px 18px;background:#004447;color:#ffffff;vertical-align:middle;border-top:5px solid #ff9f00;">
          <strong style="display:block;font-size:36px;line-height:38px;letter-spacing:1px;color:#ffffff;">FCI</strong>
          <span style="display:block;font-size:12px;line-height:16px;font-weight:bold;letter-spacing:.5px;color:#ffffff;">COMMUNITY<br>HOUSING SERVICES</span>
        </td>
        <td width="57%" style="padding:18px 20px;background:#004447;color:#ffffff;vertical-align:middle;border-top:5px solid #ff9f00;">
          <strong style="display:block;font-size:18px;line-height:22px;color:#ffffff;">FCI Community Housing Services</strong>
          <span style="display:block;margin:7px 0 10px;border-top:2px solid #ff9f00;width:100%;"></span>
          <span style="display:block;font-size:13px;line-height:21px;color:#ffffff;">Tel. 021 879 7363<br>info@fcichs.co.za<br>www.fcichs.co.za<br>West Tower Offices 2.4, Canal Walk<br>Century Boulevard, Century City, 7441</span>
        </td>
      </tr>
      <tr>
        <td colspan="2" style="padding:8px 12px;background:#004447;text-align:right;font-size:12px;line-height:18px;">
          <a href="https://www.facebook.com/profile.php?id=61509013309661" style="color:#ff9f00;text-decoration:none;">Facebook</a>&nbsp;&nbsp;
          <a href="https://x.com/FCIChs" style="color:#ff9f00;text-decoration:none;">X</a>&nbsp;&nbsp;
          <a href="https://www.instagram.com/fcicommunityhousing/" style="color:#ff9f00;text-decoration:none;">Instagram</a>&nbsp;&nbsp;
          <a href="https://www.linkedin.com/company/fci-community-housing-services" style="color:#ff9f00;text-decoration:none;">LinkedIn</a>
        </td>
      </tr>
    </table>
  </div>

  <script>
    (function(){
      const fields={name:document.getElementById('name'),title:document.getElementById('title'),start:document.getElementById('start'),ret:document.getElementById('return')};
      const out={name:document.getElementById('preview-name'),title:document.getElementById('preview-title'),start:document.getElementById('preview-start'),ret:document.getElementById('preview-return')};
      function update(){out.name.textContent=fields.name.value||'Name Surname';out.title.textContent=fields.title.value||'Job Title';out.start.textContent=fields.start.value||'[start date]';out.ret.textContent=fields.ret.value||'[return date]';}
      Object.values(fields).forEach(function(field){field.addEventListener('input',update)});
      document.getElementById('copy-button').addEventListener('click',function(){
        const area=document.getElementById('copy-area');
        const range=document.createRange();range.selectNodeContents(area);
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
        const button=this;
        const html=area.innerHTML;
        const plain=area.innerText;
        function done(){button.textContent='Copied rich HTML. Paste into Outlook';setTimeout(()=>button.textContent='Copy signature',2600);selection.removeAllRanges();}
        try{
          if(navigator.clipboard && window.ClipboardItem){
            navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})})]).then(done).catch(function(){document.execCommand('copy');done()});
          }else{document.execCommand('copy');done();}
        }catch(e){button.textContent='Select the white area and press Ctrl+C';}
      });
      update();
    }());
  </script>
</body>
</html>
