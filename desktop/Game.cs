using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("ZERO PROTOCOL")]
[assembly: AssemblyProduct("零界协议")]
[assembly: AssemblyVersion("0.2.0.0")]
[assembly: AssemblyFileVersion("0.2.0.0")]

static class Program {
    public static readonly string Data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "ZeroProtocol");
    public static Stream Asset(string key) {
        return Assembly.GetExecutingAssembly().GetManifestResourceStream(key);
    }
    static byte[] Bytes(string key) {
        using (Stream src=Asset(key))
        using (MemoryStream dest=new MemoryStream()) { src.CopyTo(dest);return dest.ToArray(); }
    }
    static Assembly Resolve(object sender,ResolveEventArgs e) {
        string name=new AssemblyName(e.Name).Name;
        if(name=="Microsoft.Web.WebView2.Core"||name=="Microsoft.Web.WebView2.WinForms")return Assembly.Load(Bytes(name+".dll"));
        return null;
    }
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [STAThread] static void Main() {
        AppDomain.CurrentDomain.AssemblyResolve+=Resolve;
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        try {
            Directory.CreateDirectory(Data);
            byte[] payload=Bytes("WebView2Loader.dll");
            string folder=Path.Combine(Data,"loader-1.0.4370.26-x64");
            Directory.CreateDirectory(folder);
            string file=Path.Combine(folder,"WebView2Loader.dll");
            using (SHA256 sha=SHA256.Create()) {
                if(!File.Exists(file)||!Equal(sha,payload,file)) File.WriteAllBytes(file,payload);
                if(!Equal(sha,payload,file))throw new InvalidDataException("Runtime file mismatch.");
            }
            Run(folder);
        } catch(Exception e) { Fail(e); }
    }
    static bool Equal(SHA256 sha,byte[] bytes,string file){
        return Convert.ToBase64String(sha.ComputeHash(bytes))==Convert.ToBase64String(sha.ComputeHash(File.ReadAllBytes(file)));
    }
    [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
    static void Run(string folder) {Application.Run(new ZeroWindow(folder));}
    public static void Fail(Exception e) {
        MessageBox.Show("启动失败。请确认系统已安装 Microsoft Edge WebView2 Runtime (x64)，并支持 WebGL 2。\n"+e.Message,"零界协议",MessageBoxButtons.OK,MessageBoxIcon.Error);
    }
}
sealed class ZeroWindow:Form {
    const string Origin="https://zero-protocol.invalid/";
    readonly WebView2 game=new WebView2();
    bool fullscreen=false;
    FormWindowState original;
    public ZeroWindow(string folder) {
        Text="零界协议    /    ZERO PROTOCOL     ·     F11 全屏";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor=Color.FromArgb(6,17,34);
        StartPosition=FormStartPosition.CenterScreen;
        MinimumSize=new Size(854,520);
        var screen=Screen.PrimaryScreen.WorkingArea;
        int width=Math.Min(1600,(int)(screen.Width*.89));
        ClientSize=new Size(width,Math.Min((int)(screen.Height*.87),width*9/16));
        CoreWebView2Environment.SetLoaderDllFolderPath(folder);
        game.Dock=DockStyle.Fill;game.DefaultBackgroundColor=BackColor;
        Controls.Add(game);
        Shown+=StartGame;
    }
    async void StartGame(object sender,EventArgs args) {
        try {
            var runtime=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Program.Data,"Profile"));
            await game.EnsureCoreWebView2Async(runtime);
            var browser=game.CoreWebView2;
            browser.Settings.AreDefaultContextMenusEnabled=false;
            browser.Settings.AreDevToolsEnabled=false;
            browser.Settings.AreBrowserAcceleratorKeysEnabled=false;
            browser.Settings.IsZoomControlEnabled=false;
            browser.Settings.IsStatusBarEnabled=false;
            browser.NewWindowRequested+=(s,e)=>{e.Handled=true;};
            browser.NavigationStarting+=(s,e)=>{e.Cancel=e.Uri!=Origin+"index.html";};
            browser.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            browser.WebResourceRequested+=(s,e)=>{
                if(e.Request.Uri.StartsWith("data:")||e.Request.Uri.StartsWith("blob:"))return;
                string key=e.Request.Uri.StartsWith(Origin,StringComparison.Ordinal)?e.Request.Uri.Substring(Origin.Length):"";
                Stream src=key.Length>0?Program.Asset("game/"+key):null;
                if(src==null){e.Response=runtime.CreateWebResourceResponse(new MemoryStream(),404,"Not Found","");return;}
                string mime=Mime(Path.GetExtension(key));
                e.Response=runtime.CreateWebResourceResponse(src,200,"OK","Content-Type: "+mime+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
            };
            browser.WebMessageReceived+=(s,e)=>{
                if(e.Source!=Origin+"index.html")return;
                string msg=e.TryGetWebMessageAsString();
                if(msg=="fullscreen")ToggleScreen();
                if(msg=="quit")BeginInvoke((MethodInvoker)Close);
            };
            browser.Navigate(Origin+"index.html");game.Focus();
        } catch(Exception e){Program.Fail(e);Close();}
    }
    static string Mime(string ext){
        switch(ext) {
            case ".html":return "text/html; charset=utf-8";
            case ".js":return "text/javascript; charset=utf-8";
            case ".css":return "text/css; charset=utf-8";
            case ".png":return "image/png";
            case ".jpg":return "image/jpeg";
            case ".svg":return "image/svg+xml";
            case ".glb":return "model/gltf-binary";
            default:return "text/plain; charset=utf-8";
        }
    }
    void ToggleScreen(){
        if(!fullscreen){
            original=WindowState;WindowState=FormWindowState.Normal;
            FormBorderStyle=FormBorderStyle.None;WindowState=FormWindowState.Maximized;
        }else{
            WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.Sizable;WindowState=original;
        }
        fullscreen=!fullscreen;
    }
}
