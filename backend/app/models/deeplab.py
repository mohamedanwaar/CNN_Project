"""
DeepLabV3+ Model Architecture for Building Damage Assessment

This model architecture matches the trained checkpoint structure.
Input: 6-channel tensor (pre + post disaster RGB concatenated)
Output: 5-class segmentation logits (background + 4 damage levels)
"""
import torch
import torch.nn as nn
import torch.nn.functional as F


class CBAM(nn.Module):
    """
    Convolutional Block Attention Module.
    Combines channel and spatial attention.
    """
    def __init__(self, channels: int, reduction: int = 16):
        super().__init__()
        # Channel attention using 1x1 convolutions
        self.fc = nn.Sequential(
            nn.Conv2d(channels, channels // reduction, 1, bias=False),
            nn.ReLU(inplace=True),
            nn.Conv2d(channels // reduction, channels, 1, bias=False)
        )
        # Spatial attention
        self.conv = nn.Conv2d(2, 1, kernel_size=7, padding=3, bias=False)
    
    def forward(self, x):
        # Channel attention
        avg_pool = F.adaptive_avg_pool2d(x, 1)
        max_pool = F.adaptive_max_pool2d(x, 1)
        channel_attn = torch.sigmoid(self.fc(avg_pool) + self.fc(max_pool))
        x = x * channel_attn
        
        # Spatial attention
        avg_out = torch.mean(x, dim=1, keepdim=True)
        max_out, _ = torch.max(x, dim=1, keepdim=True)
        spatial_attn = torch.sigmoid(self.conv(torch.cat([avg_out, max_out], dim=1)))
        x = x * spatial_attn
        
        return x


class ResBlock(nn.Module):
    """
    Residual block with CBAM attention.
    Uses 3x3 convolutions (BasicBlock style).
    """
    def __init__(self, in_channels: int, out_channels: int, stride: int = 1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_channels, out_channels, 3, stride=stride, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(out_channels)
        self.conv2 = nn.Conv2d(out_channels, out_channels, 3, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_channels)
        self.cbam = CBAM(out_channels)
        
        # Downsample if needed
        self.downsample = None
        if stride != 1 or in_channels != out_channels:
            self.downsample = nn.Sequential(
                nn.Conv2d(in_channels, out_channels, 1, stride=stride, bias=False),
                nn.BatchNorm2d(out_channels)
            )
        
        self.relu = nn.ReLU(inplace=True)
    
    def forward(self, x):
        identity = x
        
        out = self.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        out = self.cbam(out)
        
        if self.downsample is not None:
            identity = self.downsample(x)
        
        out += identity
        out = self.relu(out)
        
        return out


class ASPP(nn.Module):
    """
    Atrous Spatial Pyramid Pooling module.
    """
    def __init__(self, in_channels: int, out_channels: int = 256):
        super().__init__()
        # 4 atrous convolutions + 1 global pooling
        self.convs = nn.ModuleList([
            # 1x1 conv
            nn.Sequential(
                nn.Conv2d(in_channels, out_channels, 1, bias=False),
                nn.BatchNorm2d(out_channels),
                nn.ReLU(inplace=True)
            ),
            # 3x3 conv with dilation 6
            nn.Sequential(
                nn.Conv2d(in_channels, out_channels, 3, padding=6, dilation=6, bias=False),
                nn.BatchNorm2d(out_channels),
                nn.ReLU(inplace=True)
            ),
            # 3x3 conv with dilation 12
            nn.Sequential(
                nn.Conv2d(in_channels, out_channels, 3, padding=12, dilation=12, bias=False),
                nn.BatchNorm2d(out_channels),
                nn.ReLU(inplace=True)
            ),
            # 3x3 conv with dilation 18
            nn.Sequential(
                nn.Conv2d(in_channels, out_channels, 3, padding=18, dilation=18, bias=False),
                nn.BatchNorm2d(out_channels),
                nn.ReLU(inplace=True)
            ),
        ])
        
        # Global average pooling branch
        self.global_pool = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Conv2d(in_channels, out_channels, 1, bias=False),
            nn.ReLU(inplace=True)
        )
        
        # Project concatenated features
        self.project = nn.Sequential(
            nn.Conv2d(out_channels * 5, out_channels, 1, bias=False),
            nn.BatchNorm2d(out_channels),
            nn.ReLU(inplace=True),
            nn.Dropout(0.5)
        )
    
    def forward(self, x):
        size = x.shape[-2:]
        
        # Apply all conv branches
        features = [conv(x) for conv in self.convs]
        
        # Global pooling branch
        global_feat = self.global_pool(x)
        global_feat = F.interpolate(global_feat, size=size, mode='bilinear', align_corners=False)
        features.append(global_feat)
        
        # Concatenate and project
        x = torch.cat(features, dim=1)
        x = self.project(x)
        
        return x


class DeepLabV3Plus(nn.Module):
    """
    DeepLabV3+ for building damage assessment.
    
    Input: (B, 6, H, W) - concatenated pre and post RGB images
    Output: (B, num_classes, H, W) - segmentation logits
    """
    
    def __init__(self, num_classes: int = 5, in_channels: int = 6):
        super().__init__()
        self.num_classes = num_classes
        
        # Initial convolution (6 channels -> 64)
        self.conv1 = nn.Sequential(
            nn.Conv2d(in_channels, 64, kernel_size=7, stride=2, padding=3, bias=False),
            nn.BatchNorm2d(64),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(kernel_size=3, stride=2, padding=1)
        )
        
        # Encoder layers (ResNet-like with CBAM)
        self.layer1 = nn.Sequential(
            ResBlock(64, 64),
            ResBlock(64, 64)
        )
        
        self.layer2 = nn.Sequential(
            ResBlock(64, 128, stride=2),
            ResBlock(128, 128)
        )
        
        self.layer3 = nn.Sequential(
            ResBlock(128, 256, stride=2),
            ResBlock(256, 256)
        )
        
        self.layer4 = nn.Sequential(
            ResBlock(256, 512, stride=2),
            ResBlock(512, 512)
        )
        
        # ASPP module (input: 512 channels from layer4)
        self.aspp = ASPP(512, 256)
        
        # Low-level feature projection (from layer1, 64 channels)
        self.decoder_conv = nn.Sequential(
            nn.Conv2d(64, 48, 1, bias=False),
            nn.BatchNorm2d(48),
            nn.ReLU(inplace=True)
        )
        
        # Decoder (256 from ASPP + 48 from low-level = 304)
        self.decoder = nn.Sequential(
            nn.Conv2d(256 + 48, 256, 3, padding=1, bias=False),
            nn.BatchNorm2d(256),
            nn.ReLU(inplace=True),
            nn.Dropout(0.5),
            nn.Conv2d(256, 256, 3, padding=1, bias=False),
            nn.BatchNorm2d(256),
            nn.ReLU(inplace=True),
            nn.Dropout(0.1),
            nn.Conv2d(256, num_classes, 1)
        )
    
    def forward(self, x):
        input_size = x.shape[-2:]
        
        # Encoder
        x = self.conv1(x)
        low_level = self.layer1(x)  # For skip connection (64 channels)
        x = self.layer2(low_level)
        x = self.layer3(x)
        x = self.layer4(x)
        
        # ASPP
        x = self.aspp(x)
        
        # Decoder with skip connection
        low_level_proj = self.decoder_conv(low_level)
        x = F.interpolate(x, size=low_level_proj.shape[-2:], mode='bilinear', align_corners=False)
        x = torch.cat([x, low_level_proj], dim=1)
        x = self.decoder(x)
        
        # Final upsampling to input size
        x = F.interpolate(x, size=input_size, mode='bilinear', align_corners=False)
        
        return x


def load_model(model_path: str, device: str = 'cpu') -> DeepLabV3Plus:
    """Load trained model from checkpoint."""
    model = DeepLabV3Plus(num_classes=5, in_channels=6)
    
    checkpoint = torch.load(model_path, map_location=device, weights_only=False)
    
    # Handle different checkpoint formats
    if isinstance(checkpoint, dict):
        if 'model_state_dict' in checkpoint:
            state_dict = checkpoint['model_state_dict']
        elif 'state_dict' in checkpoint:
            state_dict = checkpoint['state_dict']
        else:
            state_dict = checkpoint
    else:
        state_dict = checkpoint
    
    # Use strict=False to handle any missing BatchNorm running stats
    model.load_state_dict(state_dict, strict=False)
    model.eval()
    
    print(f"✅ Model loaded with {sum(p.numel() for p in model.parameters()):,} parameters")
    
    return model
